#!/usr/bin/env node
// Read-only quality audit of the public Jwleria catalogue.
//
// Reads only the public listing API (`/api/catalog.json`) that every visitor's
// browser already uses, one page at a time with a pause between pages. It
// writes nothing to any provider. The report it prints contains public facts
// and counts only: no image URLs, storage paths, project refs or credentials.
//
// Usage:
//   node scripts/catalog-audit/public-catalog-audit.mjs \
//     [--origin https://jwleria.com] [--from-file all-items.json] \
//     [--out report.md] [--labels-csv labels.csv]
//
// `--from-file` audits a previously saved array of listing items instead of
// fetching, so a finding can be re-checked offline against the same snapshot.

import { readFile, writeFile } from 'node:fs/promises';

const LOCALES = ['ar', 'en', 'fr', 'es'];
const PAGE_SIZE = 50;
const PAUSE_MS = 300;

function parseArgs(argv) {
  const args = { origin: 'https://jwleria.com' };
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    const value = argv[i + 1];
    if (key === '--origin') args.origin = value;
    else if (key === '--from-file') args.fromFile = value;
    else if (key === '--out') args.out = value;
    else if (key === '--labels-csv') args.labelsCsv = value;
    else continue;
    i += 1;
  }
  return args;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchAllItems(origin) {
  const items = [];
  let pages = 1;
  for (let page = 1; page <= pages; page += 1) {
    const url = new URL('/api/catalog.json', origin);
    url.searchParams.set('pageSize', String(PAGE_SIZE));
    url.searchParams.set('page', String(page));
    const res = await fetch(url, { headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(`catalog page ${page} returned ${res.status}; stopping without retry`);
    const body = await res.json();
    pages = body.pages;
    items.push(...body.items);
    if (page < pages) await sleep(PAUSE_MS);
  }
  return items;
}

const ARABIC = /[؀-ۿ]/;
const EASTERN_DIGITS = /[٠-٩۰-۹]/;
// A label that is entirely lower case Latin (e.g. "perlee", "other collections")
// is an unformatted source key rather than a reviewed display label.
const RAW_LOWER = /^[a-z0-9][a-z0-9 &'\-.]*$/;

export function auditItems(items) {
  const byBrand = new Map();
  const labels = new Map();
  const issues = {
    missingText: 0,
    arabicNameWithoutArabic: [],
    easternDigits: [],
    duplicateSlug: [],
    duplicateReference: [],
    namesFrEqualEn: 0,
    namesEsEqualEn: 0,
  };
  const seenSlug = new Set();
  const seenRef = new Set();
  const imageCount = new Map();

  for (const item of items) {
    const brand = item.brandSlug;
    const row = byBrand.get(brand) ?? { models: 0, photographed: 0, factsOnly: 0, multiImage: 0, variants: 0 };
    row.models += 1;
    row.variants += item.model?.variantCount ?? 1;
    const images = item.images?.length ?? 0;
    if (images > 0) row.photographed += 1;
    else row.factsOnly += 1;
    if (images > 1) row.multiImage += 1;
    byBrand.set(brand, row);
    imageCount.set(images, (imageCount.get(images) ?? 0) + 1);

    for (const field of ['name', 'summary', 'collection']) {
      for (const locale of LOCALES) {
        if (!String(item[field]?.[locale] ?? '').trim()) issues.missingText += 1;
        if (field !== 'collection' && EASTERN_DIGITS.test(item[field]?.[locale] ?? '')) issues.easternDigits.push(item.slug);
      }
    }
    if (!ARABIC.test(item.name?.ar ?? '')) issues.arabicNameWithoutArabic.push(item.slug);
    if (item.name?.fr === item.name?.en) issues.namesFrEqualEn += 1;
    if (item.name?.es === item.name?.en) issues.namesEsEqualEn += 1;

    if (seenSlug.has(item.slug)) issues.duplicateSlug.push(item.slug);
    seenSlug.add(item.slug);
    const refKey = `${brand}|${item.reference}`;
    if (seenRef.has(refKey)) issues.duplicateReference.push(refKey);
    seenRef.add(refKey);

    const c = item.collection ?? {};
    const key = `${brand}|${item.collectionSlug}`;
    const label = labels.get(key) ?? {
      brand,
      slug: item.collectionSlug,
      kind: item.collectionKind,
      ar: c.ar ?? '',
      en: c.en ?? '',
      fr: c.fr ?? '',
      es: c.es ?? '',
      models: 0,
    };
    label.models += 1;
    labels.set(key, label);
  }

  const labelRows = [...labels.values()].map((label) => ({
    ...label,
    arNotArabic: !ARABIC.test(label.ar),
    enRawLower: RAW_LOWER.test(label.en),
  }));

  return { byBrand, labelRows, issues, imageCount, total: items.length };
}

function pct(n, d) {
  return d ? `${((100 * n) / d).toFixed(1)}%` : '0%';
}

export function renderReport(result, { origin, readAt }) {
  const { byBrand, labelRows, issues, imageCount, total } = result;
  const brands = [...byBrand.entries()].sort((a, b) => b[1].models - a[1].models);
  const photographed = brands.reduce((s, [, r]) => s + r.photographed, 0);
  const variants = brands.reduce((s, [, r]) => s + r.variants, 0);
  const arLabels = labelRows.filter((l) => l.arNotArabic);
  const rawLabels = labelRows.filter((l) => l.enRawLower);
  const modelsArLabel = arLabels.reduce((s, l) => s + l.models, 0);
  const modelsRawLabel = rawLabels.reduce((s, l) => s + l.models, 0);

  const lines = [];
  lines.push(`# Public catalogue quality audit`);
  lines.push('');
  lines.push(`Evidence label: **observed live** (read-only, public listing API at ${origin}, ${readAt}).`);
  lines.push('Counts are public facts. No image URL, storage path or provider identifier is recorded here.');
  lines.push('');
  lines.push('## Totals');
  lines.push('');
  lines.push(`- Model cards: ${total}; variants behind them: ${variants}.`);
  lines.push(`- Cards with at least one photograph: ${photographed} (${pct(photographed, total)}); facts-only: ${total - photographed}.`);
  lines.push(`- Photographs per card: ${[...imageCount.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k} → ${v}`).join(', ')}.`);
  lines.push('');
  lines.push('## Coverage by brand');
  lines.push('');
  lines.push('| Brand | Model cards | Variants | Photographed | Facts-only | Multi-photo |');
  lines.push('|---|---:|---:|---:|---:|---:|');
  for (const [brand, r] of brands) {
    lines.push(`| ${brand} | ${r.models} | ${r.variants} | ${r.photographed} (${pct(r.photographed, r.models)}) | ${r.factsOnly} | ${r.multiImage} |`);
  }
  lines.push('');
  lines.push('## Text checks');
  lines.push('');
  lines.push(`- Empty name/summary/collection text in any of ${LOCALES.join('/')}: ${issues.missingText}.`);
  lines.push(`- Arabic names without Arabic letters: ${issues.arabicNameWithoutArabic.length}.`);
  lines.push(`- Name or summary fields with Eastern Arabic digits: ${issues.easternDigits.length}.`);
  lines.push(`- Duplicate slugs: ${issues.duplicateSlug.length}; duplicate brand+reference: ${issues.duplicateReference.length}.`);
  lines.push(`- Names where French equals English: ${issues.namesFrEqualEn}; Spanish equals English: ${issues.namesEsEqualEn} (mostly proper model names; review, not automatically defects).`);
  lines.push('');
  lines.push('## Collection labels (shown as filter chips on brand pages)');
  lines.push('');
  lines.push(`- Distinct brand collections: ${labelRows.length}.`);
  lines.push(`- Arabic label has no Arabic letters: ${arLabels.length} collections covering ${modelsArLabel} cards (${pct(modelsArLabel, total)}).`);
  lines.push(`- English label is a raw lower-case source key: ${rawLabels.length} collections covering ${modelsRawLabel} cards.`);
  lines.push('');
  lines.push('Largest affected collections:');
  lines.push('');
  lines.push('| Brand | Collection key | Kind | Cards | ar | en | fr |');
  lines.push('|---|---|---|---:|---|---|---|');
  for (const l of [...arLabels].sort((a, b) => b.models - a.models).slice(0, 25)) {
    lines.push(`| ${l.brand} | ${l.slug} | ${l.kind} | ${l.models} | ${l.ar} | ${l.en} | ${l.fr} |`);
  }
  lines.push('');
  return lines.join('\n');
}

function csvCell(value) {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

export function renderLabelsCsv(labelRows) {
  const header = ['brand', 'collection_slug', 'kind', 'cards', 'ar_current', 'en_current', 'fr_current', 'es_current', 'ar_not_arabic', 'en_raw_lower'];
  const rows = labelRows
    .filter((l) => l.arNotArabic || l.enRawLower)
    .sort((a, b) => a.brand.localeCompare(b.brand) || b.models - a.models)
    .map((l) => [l.brand, l.slug, l.kind, l.models, l.ar, l.en, l.fr, l.es, l.arNotArabic, l.enRawLower].map(csvCell).join(','));
  return [header.join(','), ...rows].join('\n') + '\n';
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const items = args.fromFile ? JSON.parse(await readFile(args.fromFile, 'utf8')) : await fetchAllItems(args.origin);
  const result = auditItems(items);
  const report = renderReport(result, { origin: args.origin, readAt: new Date().toISOString().slice(0, 16) + 'Z' });
  if (args.out) await writeFile(args.out, report + '\n');
  else process.stdout.write(report + '\n');
  if (args.labelsCsv) await writeFile(args.labelsCsv, renderLabelsCsv(result.labelRows));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
