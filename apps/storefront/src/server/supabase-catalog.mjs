import { reviewedArabicFact } from '../components/product-facts.mjs';
import { catalogText, westernNumbers } from '../i18n/display-numbers.mjs';
import {responsiveImages} from './responsive-media.mjs';
import { CATALOG_PAGE_SIZE } from './listing-page-size.mjs';
import {MODEL_INDEX_VARIANTS, MODEL_PAGE_VARIANTS, SIZE_KINDS, assembleIndexedModel, assembleModel, orderOptionKinds, singleModel} from '../components/variant-selection.mjs';

const FIELDS = 'id,slug,reference,brand_slug,category_slug,collection_slug,collection_kind,collection_ar,collection_en,name_ar,name_en,description_ar,description_en,name_fr,name_es,description_fr,description_es,collection_fr,collection_es,images,image_variants,media_state,published_at';
const MODEL_FIELDS = `${FIELDS},model_key,model_name,variant_count,options_summary`;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const jwleriaCodePattern = /^[1-9][0-9]{4}$/;
const kindPattern = /^[a-z][a-z0-9_]{0,39}$/;
// Model text is never stricter than the row it comes from, or applying the migration would break pages
// that render today: model names copy or shorten the row's names (publicProduct accepts any length),
// option and spec values join the row's facts (intake allows 40 of up to 400 characters each), and
// option keys are derived from those values. Text is checked for presence, identifiers also for
// control characters.
const present = value => typeof value === 'string' && value.trim().length > 0;
const identifier = value => present(value) && !/[\u0000-\u001f\u007f]/.test(value);
const integer = (n, fallback, max) => Number.isFinite(Number(n)) && Number(n) >= 1 ? Math.min(Math.floor(Number(n)), max) : fallback;

// Reviewed display names for collections whose stored labels need localization.
const COLLECTION_LABELS = {
  'cartier/tank': {ar: 'تانك', en: 'Tank'},
  'cartier/ballon-de-cartier': {ar: 'بالون دو كارتييه', en: 'Ballon de Cartier'},
  'rolex/datejust': {ar: 'ديت جست', en: 'Datejust'},
  'van-cleef-and-arpels/alhambra': {ar: 'ألامبرا', en: 'Alhambra'},
  'van-cleef-and-arpels/perlee': {ar: 'بيرليه', en: 'Perlée'},
  'rolex/air-king': {ar: 'إير كينغ', en: 'Air-King'},
  'rolex/cosmograph-daytona': {ar: 'كوزموغراف دايتونا', en: 'Cosmograph Daytona'},
  'rolex/day-date': {ar: 'داي ديت', en: 'Day-Date'},
  'rolex/deepsea': {ar: 'ديب سي', en: 'Deepsea'},
  'rolex/explorer': {ar: 'إكسبلورَر', en: 'Explorer'},
  'rolex/explorer-ii': {ar: 'إكسبلورَر II', en: 'Explorer II'},
  'rolex/gmt-master-ii': {ar: 'جي إم تي ماستر II', en: 'GMT-Master II'},
  'rolex/lady-datejust': {ar: 'ليدي ديت جست', en: 'Lady-Datejust'},
  'rolex/land-dweller': {ar: 'لاند دويلَر', en: 'Land-Dweller'},
  'rolex/oyster-perpetual': {ar: 'أويستر بربتشوال', en: 'Oyster Perpetual'},
  'rolex/sea-dweller': {ar: 'سي دويلَر', en: 'Sea-Dweller'},
  'rolex/sky-dweller': {ar: 'سكاي دويلَر', en: 'Sky-Dweller'},
  'rolex/submariner': {ar: 'صبمارينر', en: 'Submariner'},
  'rolex/yacht-master': {ar: 'يخت ماستر', en: 'Yacht-Master'},
  'rolex/yacht-master-ii': {ar: 'يخت ماستر II', en: 'Yacht-Master II'},
  'iwc-schaffhausen/aquatimer': {ar: 'أكواتايمر', en: 'Aquatimer'},
  'iwc-schaffhausen/portofino': {ar: 'بورتوفينو', en: 'Portofino'},
  'iwc-schaffhausen/portugieser': {ar: 'بورتوغيزر', en: 'Portugieser'},
  'panerai/luminor': {ar: 'لومينور', en: 'Luminor'},
  'panerai/luminor-due': {ar: 'لومينور دوواي', en: 'Luminor Due'},
  'panerai/radiomir': {ar: 'راديومير', en: 'Radiomir'},
  'van-cleef-and-arpels/cadenas': {ar: 'كادُنا', en: 'Cadenas'},
  'van-cleef-and-arpels/pierre-arpels': {ar: 'بيير آربلز', en: 'Pierre Arpels'},
  'van-cleef-and-arpels/poetic-complications': {ar: 'بويتيك كومبليكايشنز', en: 'Poetic Complications'},
  'van-cleef-and-arpels/charms': {ar: 'تشارمز', en: 'Charms'},
  'piaget/altiplano': {ar: 'ألتيبلانو', en: 'Altiplano'},
  'piaget/limelight-gala': {ar: 'لايملايت غالا', en: 'Limelight Gala'},
  'piaget/piaget-polo': {ar: 'بياجيه بولو', en: 'Piaget Polo'},
  'cartier/love': {ar: 'لوف', en: 'LOVE'},
  'cartier/panthere-de-cartier': {ar: 'بانتير دو كارتييه', en: 'Panthère de Cartier'},
  'cartier/santos-de-cartier': {ar: 'سانتوس دو كارتييه', en: 'Santos de Cartier'},
  'cartier/baignoire': {ar: 'بينوار', en: 'Baignoire'},
  'cartier/juste-un-clou': {ar: 'جوست أن كلو', en: 'Juste un Clou'},
  'cartier/clash-de-cartier': {ar: 'كلاش دو كارتييه', en: 'Clash de Cartier'},
  'cartier/trinity': {ar: 'ترينيتي', en: 'Trinity'},
  'cartier/cartier-d-amour': {ar: 'كارتييه دامور', en: "Cartier d'Amour"},
  'cartier/agrafe': {ar: 'أغراف', en: 'Agrafe'},
  'cartier/coussin-de-cartier': {ar: 'كوسان دو كارتييه', en: 'Coussin de Cartier'},
  'cartier/crash': {ar: 'كراش', en: 'Crash'},
  'cartier/ecrou-de-cartier': {ar: 'إكرو دو كارتييه', en: 'Écrou de Cartier'},
  'cartier/essential-lines': {ar: 'لين إيسانسييل', en: 'Lignes Essentielles'},
  'cartier/etincelle-de-cartier': {ar: 'إتينسيل دو كارتييه', en: 'Étincelle de Cartier'},
  'cartier/grain-de-cafe': {ar: 'غران دو كافيه', en: 'Grain de Café'},
  'cartier/indomptables-de-cartier': {ar: 'أندومتابل دو كارتييه', en: 'Indomptables de Cartier'},
  'cartier/maillon-panthere': {ar: 'مايون بانتير', en: 'Maillon Panthère'},
  'cartier/myst-de-cartier': {ar: 'ميست دو كارتييه', en: 'Myst de Cartier'},
  'cartier/reflection-de-cartier': {ar: 'ريفلكشن دو كارتييه', en: 'Reflection de Cartier'},
  'cartier/roadster': {ar: 'رودستر', en: 'Roadster'},
  'cartier/tortue': {ar: 'تورتو', en: 'Tortue'},
  'cartier/chains': {ar: 'سلاسل', en: 'Chains'},
  'cartier/symbols': {ar: 'رموز', en: 'Symbols'},
  'cartier/naissance-collection': {ar: 'مجموعة نيسانس', en: 'Naissance Collection'},
  'cartier/panthere-jewellery-watches': {ar: 'ساعات بانتير المرصّعة بالمجوهرات', en: 'Panthère Jewellery Watches'},
  'cartier/ronde-and-rotonde-de-cartier': {ar: 'روند وروتوند دو كارتييه', en: 'Ronde and Rotonde de Cartier'},
  'van-cleef-and-arpels/other-collections': {ar: 'مجموعات أخرى', en: 'Other collections'},
  'audemars-piguet/royal-oak': {ar: 'رويال أوك', en: 'Royal Oak', arFrom: 'Royal Oak'},
  'audemars-piguet/royal-oak-offshore': {ar: 'رويال أوك أوفشور', en: 'Royal Oak Offshore', arFrom: 'Royal Oak Offshore'},
  'audemars-piguet/remaster': {ar: 'ريماستر', en: 'Remaster', arFrom: 'Remaster'},
  'jaeger-lecoultre/rendez-vous-classic': {ar: 'رانديفو كلاسيك', en: 'Rendez-Vous Classic', arFrom: 'Rendez-Vous Classic'},
  'jaeger-lecoultre/rendez-vous-jewellery': {ar: 'رانديفو للمجوهرات', en: 'Rendez-Vous Jewellery'},
  'jaeger-lecoultre/rendez-vous-dazzling': {ar: 'رانديفو دازلِنغ', en: 'Rendez-Vous Dazzling', arFrom: 'دازلينغ رانديفو'},
  'jaeger-lecoultre/reverso-classic': {ar: 'ريفيرسو كلاسيك', en: 'Reverso Classic', arFrom: 'Reverso Classic'},
  'jaeger-lecoultre/reverso-one': {ar: 'ريفيرسو ون', en: 'Reverso One'},
  'jaeger-lecoultre/reverso-tribute': {ar: 'ريفيرسو تريبيوت', en: 'Reverso Tribute', arFrom: 'Reverso Tribute'},
  'jaeger-lecoultre/calibre-101-secrets': {ar: 'كاليبر 101 سيكريتس', en: 'Calibre 101 Secrets'},
  'loewe/puzzle': {ar: 'بازِل', en: 'Puzzle', arFrom: 'Puzzle'},
  'loewe/flamenco': {ar: 'فلامنكو', en: 'Flamenco', arFrom: 'Flamenco'},
  'loewe/amazona': {ar: 'أمازونا', en: 'Amazona', arFrom: 'Amazona'},
  'loewe/hammock': {ar: 'هاموك', en: 'Hammock', arFrom: 'Hammock'},
  'longchamp/le-foulonne': {ar: 'لو فولونيه', en: 'Le Foulonné', arFrom: 'Le Foulonné'},
  'longchamp/epure': {ar: 'إيبور', en: 'Épure', arFrom: 'Épure'},
  'longchamp/boxford': {ar: 'بوكسفورد', en: 'Boxford', arFrom: 'Boxford'},
  'longchamp/le-roseau': {ar: 'لو روزو', en: 'Le Roseau', arFrom: 'Le Roseau'},
  'longchamp/le-pliage-xtra': {ar: 'لو بلياج إكسترا', en: 'Le Pliage Xtra', arFrom: 'Le Pliage Xtra'},
  'longchamp/le-pliage-energy': {ar: 'لو بلياج إنيرجي', en: 'Le Pliage Energy', arFrom: 'Le Pliage Energy'},
  'longchamp/le-pliage-original': {ar: 'لو بلياج أوريجينال', en: 'Le Pliage Original', arFrom: 'Le Pliage Original'},
  'longchamp/le-pliage-collection': {ar: 'مجموعة لو بلياج', en: 'Le Pliage Collection', arFrom: 'Le Pliage Collection'},
  'longchamp/daylong': {ar: 'دايلونغ', en: 'Daylong', arFrom: 'Daylong'},
  'longchamp/le-smart': {ar: 'لو سمارت', en: 'Le Smart', arFrom: 'Le Smart'},
  'longchamp/le-pliage-one': {ar: 'لو بلياج ون', en: 'Le Pliage One', arFrom: 'Le Pliage One'},
  'longchamp/complice': {ar: 'كومبليس', en: 'Complice', arFrom: 'Complice'},
  'longchamp/la-voyageuse': {ar: 'لا فواياجوز', en: 'La Voyageuse', arFrom: 'La Voyageuse'},
  'longchamp/longchamp-3d': {ar: 'لونشان ثلاثي الأبعاد', en: 'Longchamp 3D', arFrom: 'Longchamp 3D'},
  'longchamp/longchamp-pocket': {ar: 'لونشان بوكيت', en: 'Longchamp Pocket', arFrom: 'Longchamp Pocket'},
  'longchamp/cheval-longchamp': {ar: 'شوفال لونشان', en: 'Cheval Longchamp', arFrom: 'Cheval Longchamp'},
  'longchamp/cavalier': {ar: 'كافالييه', en: 'Cavalier', arFrom: 'Cavalier'},
  'longchamp/la-baroudeuse': {ar: 'لا بارودوز', en: 'La Baroudeuse', arFrom: 'La Baroudeuse'},
  'longchamp/candice': {ar: 'كانديس', en: 'Candice', arFrom: 'Candice'},
  'longchamp/lgp-travel': {ar: 'إل جي بي للسفر', en: 'LGP Travel', arFrom: 'LGP Travel'},
  'longchamp/longchamp-sur-seine': {ar: 'لونشان سور سين', en: 'Longchamp sur Seine', arFrom: 'Longchamp sur Seine'},
  'longchamp/le-cadence': {ar: 'لو كادانس', en: 'Le Cadence', arFrom: 'Le Cadence'},
  'longchamp/re-play': {ar: 'ري بلاي', en: 'Re-Play', arFrom: 'Re-Play'},
  'longchamp/caroline-helain-x-longchamp': {ar: 'كارولين هيلين بالتعاون مع لونشان', en: 'Caroline Hélain x Longchamp', arFrom: 'Caroline Hélain x Longchamp'},
  'prada/prada-galleria': {ar: 'برادا غاليريا', en: 'Prada Galleria', arFrom: 'Prada Galleria'},
  'prada/prada-re-edition': {ar: 'برادا ري إديشن', en: 'Prada Re-Edition', arFrom: 'Prada Re-Edition'},
  'prada/prada-buckle': {ar: 'برادا باكل', en: 'Prada Buckle', arFrom: 'Prada Buckle'},
  'prada/prada-bonnie': {ar: 'برادا بوني', en: 'Prada Bonnie', arFrom: 'Prada Bonnie'},
  'prada/prada-arque': {ar: 'برادا آركيه', en: 'Prada Arqué', arFrom: 'Prada Arqué'},
  'prada/prada-cleo': {ar: 'برادا كليو', en: 'Prada Cleo', arFrom: 'Prada Cleo'},
  'prada/prada-panier': {ar: 'برادا بانييه', en: 'Prada Panier', arFrom: 'Prada Panier'},
  'bottega-veneta/maxi-intreccio-tote': {ar: 'ماكسي إنتريتشو توت', en: 'Maxi Intreccio Tote', arFrom: 'Maxi Intreccio Tote'},
  'loewe/cala': {ar: 'كالا', en: 'Cala', arFrom: 'Cala'},
  'loewe/loewe-font-tote': {ar: 'لويفي فونت', en: 'LOEWE Font Tote', arFrom: 'Loewe font tote', enFrom: 'Loewe font tote'},
  'loewe/woven-basket': {ar: 'سلة منسوجة', en: 'Woven Basket', arFrom: 'Woven basket', enFrom: 'Woven basket'},
  'loewe/bracelet-pouch': {ar: 'حقيبة سوار', en: 'Bracelet Pouch', arFrom: 'Bracelet pouch', enFrom: 'Bracelet pouch'},
  'loewe/puzzle-fold': {ar: 'بازِل فولد', en: 'Puzzle Fold', arFrom: 'Puzzle fold', enFrom: 'Puzzle fold'},
  'loewe/braid': {ar: 'برايد', en: 'Braid', arFrom: 'Braid'},
  'loewe/drawstring-pouch': {ar: 'حقيبة صغيرة برباط', en: 'Drawstring Pouch', arFrom: 'Drawstring pouch', enFrom: 'Drawstring pouch'},
  'loewe/anagram-pebble': {ar: 'أناغرام بيبل', en: 'Anagram Pebble', arFrom: 'Anagram pebble', enFrom: 'Anagram pebble'},
  'loewe/essential': {ar: 'إسينشال', en: 'Essential', arFrom: 'Essential'},
  'loewe/flex': {ar: 'فليكس', en: 'Flex', arFrom: 'Flex'},
  'loewe/goya': {ar: 'غويا', en: 'Goya', arFrom: 'Goya'},
  'loewe/bilbao': {ar: 'بلباو', en: 'Bilbao', arFrom: 'Bilbao'},
  'loewe/convertible': {ar: 'قابلة للتحويل', en: 'Convertible', arFrom: 'Convertible'},
  'loewe/box': {ar: 'بوكس', en: 'Box', arFrom: 'Box'},
  'loewe/loewe-graphic': {ar: 'لويفي غرافيك', en: 'LOEWE Graphic', arFrom: 'Loewe graphic', enFrom: 'Loewe graphic'},
  'loewe/loewe-patch': {ar: 'لويفي باتش', en: 'LOEWE Patch', arFrom: 'Loewe patch', enFrom: 'Loewe patch'},
  'loewe/bolso-tent': {ar: 'بولسو تنت', en: 'Bolso Tent', arFrom: 'Bolso tent', enFrom: 'Bolso tent'},
  'loewe/military': {ar: 'ميليتاري', en: 'Military', arFrom: 'Military'},
  'loewe/animations': {ar: 'أنيميشنز', en: 'Animations', arFrom: 'Animations'},
  'loewe/glim': {ar: 'غليم', en: 'Glim', arFrom: 'Glim'},
  'loewe/bucket-flecos': {ar: 'باكيت بأهداب', en: 'Bucket Flecos', arFrom: 'Bucket flecos', enFrom: 'Bucket flecos'},
  'loewe/swing': {ar: 'سوينغ', en: 'Swing', arFrom: 'Swing'},
  'loewe/nest': {ar: 'نيست', en: 'Nest', arFrom: 'Nest'},
  'loewe/madrid': {ar: 'مدريد', en: 'Madrid', arFrom: 'Madrid'},
  'loewe/squeeze': {ar: 'سكويز', en: 'Squeeze', arFrom: 'Squeeze'},
  'loewe/bucket': {ar: 'باكيت', en: 'Bucket', arFrom: 'Bucket'},
  'loewe/bunny': {ar: 'باني', en: 'Bunny', arFrom: 'Bunny'},
  'loewe/slit': {ar: 'سليت', en: 'Slit', arFrom: 'Slit'},
  'loewe/halo': {ar: 'هالو', en: 'Halo', arFrom: 'Halo'},
  'bottega-veneta/women-s-chain-knot': {ar: 'تشين نوت', en: 'Chain Knot', arFrom: "Women's CHAIN KNOT", enFrom: "Women's CHAIN KNOT"},
};

/** Replace slug placeholders and explicitly reviewed untranslated Arabic values. */
function collectionDisplay(brand, row) {
  const { collection_slug: slug, collection_ar: ar, collection_en: en } = row;
  const label = row.collection_kind === 'source_group' ? undefined : COLLECTION_LABELS[`${brand}/${slug}`];
  const spacedSlug = slug.replaceAll('-', ' ');
  // One shared guard per locale: the lowercase slug, its spaced form, or that locale's exact reviewed fallback.
  const matches = (value, from) => value.trim() === slug || value.trim() === spacedSlug || (from !== undefined && value.trim() === from);
  return {
    ar: catalogText(label && matches(ar, label.arFrom) ? label.ar : ar),
    en: catalogText(label && matches(en, label.enFrom) ? label.en : en),
  };
}

function collectionOptions(brand, rows) {
  // Distinct stored label pairs can collapse into the same visible option.
  const options = new Map();
  for (const row of rows) {
    const slug = row.collection_slug;
    const name = collectionDisplay(brand, row);
    const key = JSON.stringify([slug, name.ar, name.en]);
    options.set(key, {slug, name});
  }
  return [...options.values()];
}

export function normalizeSearch(s = '') {
  return westernNumbers(String(s).normalize('NFKC'))
    // The catalog search index uses decimal points, including for Code 11.59.
    .replace(/(\d),(?=\d{1,2}(?![\d,]))/g, '$1.')
    .toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').trim().slice(0, 200);
}

/**
 * Decision 0027: the brand's own page for exactly this reference, as the database projects it (official_url), shown only
 * when it is an https URL with no credentials, port, query or fragment (so no tracking parameter) whose path names the
 * reference. Anything else, or no value (a database without the column), shows no link.
 */
export function officialPage(value, reference) {
  if (typeof value !== 'string' || typeof reference !== 'string' || !reference.trim() || value.length > 2000) return undefined;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || u.search || u.hash || value.includes('?') || value.includes('#')) return undefined;
    return decodeURIComponent(u.pathname).toLowerCase().includes(reference.toLowerCase()) ? u.href : undefined;
  } catch { return undefined; }
}

/** @returns {import('../contracts/catalog').PublicProduct} */
export function publicProduct(row) {
  if (!row || !slugPattern.test(row.slug) || !slugPattern.test(row.brand_slug) || !slugPattern.test(row.category_slug) || !slugPattern.test(row.collection_slug)) throw new Error('Invalid published catalog identity');
  const collectionKind = row.collection_kind ?? 'collection';
  if (!['collection','source_group'].includes(collectionKind)) throw new Error('Invalid published collection kind');
  const factsOnly = row.media_state === 'facts_only';
  if (!Array.isArray(row.images) || (!row.images.length && !factsOnly) || (factsOnly && row.images.length > 0) || row.images.some(s => {
    if (typeof s !== 'string') return true;
    try { const u = new URL(s); return u.protocol !== 'https:' || Boolean(u.username || u.password); } catch { return true; }
  })) throw new Error('Invalid published catalog images');
  for (const field of ['id','reference','name_ar','name_en','collection_ar','collection_en','published_at']) {
    if (typeof row[field] !== 'string' || !row[field].trim()) throw new Error('Incomplete published catalog');
  }
  const officialUrl = officialPage(row.official_url, row.reference);
  const jwleriaCode = row.jwleria_code;
  const collectionName = collectionDisplay(row.brand_slug, row);
  return {
    ...(officialUrl ? { officialUrl } : {}),
    ...(Number.isInteger(jwleriaCode) && jwleriaCode >= 10000 && jwleriaCode <= 99999 ? { jwleriaCode } : {}),
    ...(row.dimensions_image_url === `https://jwleria.com/api/dimensions/${row.slug}.svg` ? { dimensionsImageUrl: row.dimensions_image_url } : {}),
    id: row.id, slug: row.slug, reference: westernNumbers(row.reference),
    brandSlug: row.brand_slug, categorySlug: row.category_slug,
    collectionSlug: row.collection_slug,
    collectionKind: collectionKind === 'source_group' ? 'source-group' : 'collection',
    collection: { ...collectionName, ...(present(row.collection_fr) ? {fr: catalogText(row.collection_fr)} : {}), ...(present(row.collection_es) ? {es: catalogText(row.collection_es)} : {}) },
    name: { ar: catalogText(row.name_ar), en: catalogText(row.name_en), ...(present(row.name_fr) ? {fr: catalogText(row.name_fr)} : {}), ...(present(row.name_es) ? {es: catalogText(row.name_es)} : {}) },
    summary: {
      ar: catalogText(row.description_ar || `${row.name_ar} — ${collectionName.ar}`),
      en: catalogText(row.description_en || `${row.name_en} — ${collectionName.en}`),
      ...(present(row.description_fr) ? {fr: catalogText(row.description_fr)} : {}),
      ...(present(row.description_es) ? {es: catalogText(row.description_es)} : {}),
    },
    image: row.images[0] ?? null, images: [...row.images],
    imageVariants:responsiveImages(row.image_variants,row.images,factsOnly),
    mediaKind: factsOnly ? 'facts-only' : 'verified-product', isPreview: false, addedAt: row.published_at,
  };
}

function configuration(config) {
  const url = new URL(config.url);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/' || !url.hostname.endsWith('.supabase.co')) throw new Error('Invalid catalog server configuration');
  if (typeof config.key !== 'string' || !config.key) throw new Error('Missing catalog read key');
  return url;
}

// A missing migration object falls back to today's reads; every other failure stays a failure.
// PGRST202/PGRST205 are PostgREST's schema-cache misses; 42P01/42883 are the same miss on older PostgREST.
// Each counts only as an HTTP 404 whose message names that exact relation or function.
const MISSING_CODES = new Set(['PGRST202','PGRST205','42P01','42883']);
const MISSING_TTL = 60000;
const missingFeatures = new Map();
class MissingFeature extends Error {}

async function reportsMissing(response, name) {
  if (response.status !== 404) return false;
  const body = await response.clone().json().catch(() => null);
  return Boolean(body && MISSING_CODES.has(body.code) && typeof body.message === 'string' && new RegExp(`(?:^|[^a-z0-9_])${name}(?:[^a-z0-9_]|$)`).test(body.message));
}

// Remembered per isolate briefly, so a not-yet-applied migration does not double every request.
/** @template T @param {{url: string}} config @param {string} feature @param {() => Promise<T>} read @param {() => Promise<T>} fallback @returns {Promise<T>} */
async function withFallback(config, feature, read, fallback) {
  const key = `${config.url}|${feature}`;
  if (missingFeatures.get(key) > Date.now()) return fallback();
  missingFeatures.delete(key);
  try { return await read(); } catch (error) {
    if (!(error instanceof MissingFeature)) throw error;
    missingFeatures.set(key, Date.now() + MISSING_TTL);
    return fallback();
  }
}

async function get(config, path, params, fetcher, {count = false, feature} = {}) {
  const endpoint = new URL(path, configuration(config));
  endpoint.search = params.toString();
  const headers = { apikey: config.key, Accept: 'application/json', ...(count ? {Prefer: 'count=exact'} : {}) };
  // New publishable keys aren't JWTs; legacy anon JWTs also need Authorization.
  if (!config.key.startsWith('sb_publishable_')) headers.Authorization = `Bearer ${config.key}`;
  const response = await fetcher(endpoint, { headers, signal: AbortSignal.timeout(8000), redirect: 'manual' });
  if (feature && await reportsMissing(response, feature)) throw new MissingFeature(feature);
  return response;
}

async function request(config, query, fetcher, relation = 'jwl_catalog', feature) {
  const response = await get(config, `/rest/v1/${relation}`, query, fetcher, {count: true, feature});
  if (response.status===416) {
    const count=response.headers.get('content-range')?.split('/')[1];
    if(count && /^\d+$/.test(count))return {rows:[],total:Number(count)};
  }
  if (!response.ok) throw new Error(`Catalog read failed (${response.status})`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Invalid catalog response');
  const count = response.headers.get('content-range')?.split('/')[1];
  if (!count || !/^\d+$/.test(count)) throw new Error('Missing catalog count');
  return { rows, total: Number(count) };
}

const localized = (value, message) => {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !present(value.ar) || !present(value.en)) throw new Error(message);
  return {ar: catalogText(value.ar), en: catalogText(value.en), ...(present(value.fr) ? {fr: catalogText(value.fr)} : {}), ...(present(value.es) ? {es: catalogText(value.es)} : {})};
};
// A value without a reviewed Arabic translation keeps its English text and is marked as English. So is a
// reviewed "translation" that keeps a trademark in Latin script (Oystersteel, Sundust, D-blue): the Arabic
// page shows Latin text either way, and it needs lang/dir marking to be read and spoken correctly.
const latinOnly = text => /[A-Za-z]/.test(text) && !/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/.test(text);
const valueLang = (lang, value, message) => {
  if (![undefined, null, 'ar', 'en', 'fr', 'es'].includes(lang)) throw new Error(message);
  return lang === 'en' || (lang !== 'ar' && latinOnly(value.ar)) ? {valueLang: /** @type {'en'} */ ('en')} : {};
};

/** @returns {import('../contracts/catalog').ModelSummary | undefined} */
function modelSummary(row) {
  if (row.model_key === null || row.model_key === undefined) return undefined;
  if (!identifier(row.model_key)) throw new Error('Invalid model identity');
  const name = localized(row.model_name, 'Invalid model name');
  const count = row.variant_count;
  const summary = row.options_summary ?? {};
  if (!Number.isSafeInteger(count) || count < 1 || count > 10000 || typeof summary !== 'object' || Array.isArray(summary) || Object.keys(summary).length > 8) throw new Error('Invalid model summary');
  const options = Object.entries(summary).map(([kind, n]) => {
    if (!kindPattern.test(kind) || !Number.isSafeInteger(n) || n < 1 || n > count) throw new Error('Invalid model summary');
    return {kind, count: n};
  });
  return {key: row.model_key, name, variantCount: count, options: orderOptionKinds(options)};
}

/** A listing row from the model projection: its primary variant plus the model summary. */
export function publicModelRow(row) {
  const product = publicProduct(row);
  const model = modelSummary(row);
  return model ? {...product, model} : product;
}

const CATALOG = {relation: 'jwl_catalog', fields: FIELDS, map: publicProduct, unit: 'products'};
const MODELS = {relation: 'jwl_catalog_models', fields: MODEL_FIELDS, map: publicModelRow, unit: 'models', feature: 'jwl_catalog_models'};
// A searched card shows the variant the term found (its reference, link and inquiry), still one card per model.
const MODEL_SEARCH = {...MODELS, relation: 'rpc/jwl_catalog_models_search', feature: 'jwl_catalog_models_search', searchArg: 'p_term'};

/** @returns {Promise<import('../contracts/catalog').ProductPage>} */
export function queryCatalog(config, query = {}, fetcher = fetch) { return listing(config, query, fetcher, CATALOG); }

/** One card per model; today's catalog read only while the model view does not exist yet.
 * @returns {Promise<import('../contracts/catalog').ProductPage>} */
export function queryModels(config, query = {}, fetcher = fetch) {
  const source = normalizeSearch(query.search) ? MODEL_SEARCH : MODELS;
  return withFallback(config, source.feature, () => listing(config, query, fetcher, source), () => queryCatalog(config, query, fetcher));
}

async function listing(config, query, fetcher, source) {
  const pageSize = integer(query.pageSize, 12, CATALOG_PAGE_SIZE);
  const page = integer(query.page, 1, 10000);
  const params = new URLSearchParams({ select: source.fields, order: 'published_at.desc,id.asc', limit: String(pageSize), offset: String((page - 1) * pageSize) });
  for (const [key, field] of [['brand','brand_slug'],['category','category_slug'],['collection','collection_slug']]) {
    if (query[key]) {
      if (!slugPattern.test(query[key])) return {items:[],total:0,page:1,pageSize,pages:0,unit:source.unit};
      params.set(field, `eq.${query[key]}`);
    }
  }
  if (query.collection) params.set('collection_kind','eq.collection');
  const term = normalizeSearch(query.search);
  const pattern = term.replace(/[*,()%_\\]/g, ' ').replace(/\s+/g, ' ');
  if (term && source.searchArg) params.set(source.searchArg, pattern);
  else if (term) params.set('search_text', `ilike.*${pattern}*`);
  const { rows, total } = await request(config, params, fetcher, source.relation, source.feature);
  const pages = Math.ceil(total / pageSize);
  if (page > Math.max(1, pages)) return listing(config, {...query,page:Math.max(1,pages)}, fetcher, source);
  return {items:rows.map(source.map),total,page,pageSize,pages,unit:source.unit};
}

export async function readProduct(config, slug, fetcher = fetch) {
  if (!slugPattern.test(slug)) return undefined;
  const {rows} = await request(config, new URLSearchParams({select:FIELDS,slug:`eq.${slug}`,limit:'1'}), fetcher);
  return rows[0] ? publicProduct(rows[0]) : undefined;
}

/** A five-digit code resolves to its exact public variant. Other terms continue through catalog search. */
export async function readProductSlugByCode(config, value, fetcher = fetch) {
  const code = westernNumbers(String(value ?? '').normalize('NFKC')).trim();
  if (!jwleriaCodePattern.test(code)) return undefined;
  const feature = 'jwl_catalog_slug_by_code';
  return withFallback(config, feature, async () => {
    const response = await get(config, `/rest/v1/rpc/${feature}`, new URLSearchParams({ p_code: code }), fetcher, { feature });
    if (!response.ok) throw new Error(`Product code read failed (${response.status})`);
    const slug = await response.json();
    if (slug === null) return undefined;
    if (typeof slug !== 'string' || !slugPattern.test(slug)) throw new Error('Invalid product code response');
    return slug;
  }, async () => undefined);
}

function variantOptions(value) {
  if (!Array.isArray(value) || value.length > 8) throw new Error('Invalid variant options');
  const kinds = new Set();
  return value.map(o => {
    if (!o || typeof o !== 'object' || !kindPattern.test(o.kind) || kinds.has(o.kind) || !identifier(o.key)) throw new Error('Invalid variant options');
    kinds.add(o.kind);
    const message = 'Invalid variant options';
    const text = localized(o.value, message);
    const ar = reviewedArabicFact(text.ar);
    const language = valueLang(o.value_lang, text, message);
    return {kind: o.kind, key: o.key, label: localized(o.label, message), value: ar ? {...text, ar} : text, ...(ar ? {} : language)};
  });
}

function variantSpecs(value) {
  if (!Array.isArray(value) || value.length > 40) throw new Error('Invalid variant specs');
  return value.map(s => {
    if (!s || typeof s !== 'object' || !kindPattern.test(s.kind)) throw new Error('Invalid variant specs');
    return {kind: s.kind, label: localized(s.label, 'Invalid variant specs'), value: localized(s.value, 'Invalid variant specs'), ...(s.measurements ? { measurements: s.measurements } : {}), ...valueLang(s.value_lang, s.value, 'Invalid variant specs')};
  });
}

/** @returns {import('../contracts/catalog').ProductVariant} */
export function publicVariant(row) {
  const product = publicProduct(row);
  if (!Number.isSafeInteger(row.position) || row.position < 0 || typeof row.is_primary !== 'boolean') throw new Error('Invalid variant position');
  return {...product, options: variantOptions(row.options), specs: variantSpecs(row.specs), position: row.position, isPrimary: row.is_primary};
}

/**
 * Validates the one-round-trip model envelope for an addressed variant slug.
 * @returns {import('../contracts/catalog').ProductModel | undefined}
 */
export function productModel(data, slug) {
  if (data === null) return undefined;
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Array.isArray(data.variants) || data.variants.length > MODEL_PAGE_VARIANTS) throw new Error('Invalid product model response');
  const product = publicProduct(data.product);
  if (product.slug !== slug) throw new Error('Invalid product model identity');
  if (data.model_key === null || data.model_key === undefined || !data.variants.length) return singleModel(product);
  if (!identifier(data.model_key)) throw new Error('Invalid product model identity');
  const name = localized(data.model_name, 'Invalid model name');
  const variants = data.variants.map(publicVariant);
  if (new Set(variants.map(v => v.slug)).size !== variants.length || new Set(variants.map(v => v.id)).size !== variants.length || variants.some(v => v.brandSlug !== product.brandSlug)) throw new Error('Invalid product model variants');
  // The bounded list can omit a late addressed variant; it stays reachable with whatever options it carries.
  if (!variants.some(v => v.slug === slug)) variants.push(publicVariant({options: [], specs: [], position: Number.MAX_SAFE_INTEGER, is_primary: false, ...data.product}));
  return assembleModel(data.model_key, name, variants, slug);
}

/** @returns {import('../contracts/catalog').VariantLink} */
function variantLink(row) {
  if (!row || typeof row !== 'object' || !identifier(row.id) || !slugPattern.test(row.slug ?? '') || !present(row.reference)) throw new Error('Invalid model variant link');
  if (!Number.isSafeInteger(row.position) || row.position < 0 || typeof row.is_primary !== 'boolean' || typeof row.has_image !== 'boolean') throw new Error('Invalid model variant link');
  return {id: row.id, slug: row.slug, reference: westernNumbers(row.reference), options: variantOptions(row.options), position: row.position, isPrimary: row.is_primary, hasImage: row.has_image};
}

/** @returns {import('../contracts/catalog').ModelSize[]} */
function modelSizes(value) {
  if (!Array.isArray(value) || value.length > 60) throw new Error('Invalid model sizes');
  const keys = new Set();
  return value.map(size => {
    if (!size || typeof size !== 'object' || !identifier(size.key) || keys.has(size.key) || !Number.isSafeInteger(size.variant_count) || size.variant_count < 1) throw new Error('Invalid model sizes');
    keys.add(size.key);
    const [option] = variantOptions([size.option]);
    const counts = size.options ?? {};
    if (!SIZE_KINDS.includes(option.kind) || option.key !== size.key || !counts || typeof counts !== 'object' || Array.isArray(counts)
      || Object.entries(counts).some(([kind, n]) => !kindPattern.test(kind) || !Number.isSafeInteger(n) || n < 1 || n > size.variant_count)) throw new Error('Invalid model sizes');
    return {key: size.key, option, variantCount: size.variant_count, facts: variantSpecs(size.facts), options: orderOptionKinds(Object.entries(counts).map(([kind, count]) => ({kind, count})))};
  });
}

/** Another variant's approved photograph, validated like a product row's own images. @returns {import('../contracts/catalog').RepresentativeImage | undefined} */
function representativeImage(value) {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== 'object' || !slugPattern.test(value.slug ?? '') || !present(value.reference) || typeof value.same_size !== 'boolean') throw new Error('Invalid representative image');
  const {images, imageVariants} = publicProduct({...SHAPE, images: value.images, image_variants: value.image_variants, media_state: 'approved_media'});
  if (!images.length) throw new Error('Invalid representative image');
  const sizeOption = value.size_option === null || value.size_option === undefined ? undefined : variantOptions([value.size_option])[0];
  return {slug: value.slug, reference: westernNumbers(value.reference), images, imageVariants, sizeOption, sameSize: value.same_size};
}
// The fixed identity a representative image is validated against; only its images and their variants are taken from it.
const SHAPE = {id: 'representative', slug: 'representative', reference: 'representative', brand_slug: 'representative', category_slug: 'representative', collection_slug: 'representative',
  collection_ar: '-', collection_en: '-', name_ar: '-', name_en: '-', published_at: '-'};

/**
 * Validates the v2 model envelope: the addressed variant in full, every variant of its model as a link, its real
 * sizes and, when it has no photograph of its own, the model's representative one.
 * @returns {import('../contracts/catalog').ProductModel | undefined}
 */
export function productModelIndex(data, slug) {
  if (data === null) return undefined;
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Array.isArray(data.variants) || data.variants.length > MODEL_INDEX_VARIANTS
    || !Number.isSafeInteger(data.variant_count) || data.variant_count < data.variants.length) throw new Error('Invalid product model response');
  const selected = publicVariant(data.product);
  if (selected.slug !== slug) throw new Error('Invalid product model identity');
  if (data.model_key === null || data.model_key === undefined || !data.variants.length) return singleModel(selected);
  if (!identifier(data.model_key)) throw new Error('Invalid product model identity');
  const name = localized(data.model_name, 'Invalid model name');
  const links = data.variants.map(variantLink);
  if (new Set(links.map(v => v.slug)).size !== links.length || new Set(links.map(v => v.id)).size !== links.length) throw new Error('Invalid product model variants');
  if (!links.some(v => v.slug === slug)) links.push({id: selected.id, slug, reference: selected.reference, options: selected.options, position: Number.MAX_SAFE_INTEGER, isPrimary: false});
  const model = assembleIndexedModel(data.model_key, name, links, selected);
  if (model.key === null) return model;
  return {...model, variantCount: data.variant_count, sizes: modelSizes(data.sizes ?? []), representative: representativeImage(data.representative)};
}

/** @returns {Promise<import('../contracts/catalog').ProductModel | undefined>} */
export async function readProductModel(config, slug, fetcher = fetch) {
  if (!slugPattern.test(slug)) return undefined;
  return readIndexedProductModel(config, slug, fetcher, 'jwl_product_model_v3', () =>
    readIndexedProductModel(config, slug, fetcher, 'jwl_product_model_v2', () => readBoundedProductModel(config, slug, fetcher)));
}

function readIndexedProductModel(config, slug, fetcher, feature, fallback) {
  return withFallback(config, feature, async () => {
    const response = await get(config, `/rest/v1/rpc/${feature}`, new URLSearchParams({ p_slug: slug }), fetcher, { feature });
    if (!response.ok) throw new Error(`Product model read failed (${response.status})`);
    return productModelIndex(await response.json(), slug);
  }, fallback);
}

function readBoundedProductModel(config, slug, fetcher) {
  return withFallback(config, 'jwl_product_model', async () => {
    const response = await get(config, '/rest/v1/rpc/jwl_product_model', new URLSearchParams({p_slug: slug}), fetcher, {feature: 'jwl_product_model'});
    if (!response.ok) throw new Error(`Product model read failed (${response.status})`);
    return productModel(await response.json(), slug);
  }, async () => singleModel(await readProduct(config, slug, fetcher)));
}

export async function listCollections(config, brand, fetcher = fetch) {
  if (!slugPattern.test(brand)) return [];
  // A separate distinct collection projection prevents loading every product.
  const url = new URL('/rest/v1/jwl_collections', configuration(config));
  url.search = new URLSearchParams({select:'collection_slug,collection_ar,collection_en',brand_slug:`eq.${brand}`,order:'collection_en.asc',limit:'200'}).toString();
  const headers = {apikey:config.key};
  if (!config.key.startsWith('sb_publishable_')) headers.Authorization = `Bearer ${config.key}`;
  const response = await fetcher(url,{headers,signal:AbortSignal.timeout(8000),redirect:'manual'});
  if (!response.ok) throw new Error(`Collections read failed (${response.status})`);
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.some(r=>!slugPattern.test(r.collection_slug) || typeof r.collection_ar !== 'string' || typeof r.collection_en !== 'string')) throw new Error('Invalid collection response');
  return collectionOptions(brand, rows);
}

export function listPublishedBrands(config,fetcher=fetch) {
  return readPublishedBrands(config, '/rest/v1/jwl_brands', {}, fetcher);
}

export function listCategoryBrands(config,category,fetcher=fetch) {
  if(!slugPattern.test(category))return Promise.resolve([]);
  return readPublishedBrands(config, '/rest/v1/jwl_category_brands', {category_slug:`eq.${category}`}, fetcher);
}

async function readPublishedBrands(config,path,filters,fetcher) {
  const params=new URLSearchParams({select:'brand_slug,brand_name,brand_tier',order:'brand_slug.asc',limit:'500',...filters});
  const response=await get(config,path,params,fetcher);
  if(!response.ok)throw new Error(`Brand directory read failed (${response.status})`);
  const rows=await response.json();
  return publishedBrands(rows);
}

/** @returns {import('../contracts/catalog').Brand[]} */
function publishedBrands(rows) {
  if(!Array.isArray(rows)||rows.some(r=>!r||!slugPattern.test(r.brand_slug)||typeof r.brand_name!=='string'||!r.brand_name.trim()||!['luxury','accessible','contemporary'].includes(r.brand_tier)))throw new Error('Invalid brand directory');
  return rows.map(r=>{
    const name=catalogText(r.brand_name);
    return {id:`brand-${r.brand_slug}`,slug:r.brand_slug,name,tier:r.brand_tier,summary:{ar:`مختارات ${name}. الاستفسار عن التفاصيل عبر واتساب.`,en:`${name} selections. Ask about the details on WhatsApp.`}};
  });
}

// One database snapshot avoids waiting for three separate metadata round trips.
// This public read is not cached here; the existing HTML-only cache owns staleness.
/** @returns {Promise<{result: import('../contracts/catalog').ProductPage, collections: {slug: string, name: import('../contracts/catalog').LocalizedText}[], brands: import('../contracts/catalog').Brand[], brand: import('../contracts/catalog').Brand | undefined}>} */
export function readBrandPage(config, brand, query = {}, fetcher = fetch) {
  return brandPage(config, brand, query, fetcher, {fn: 'jwl_brand_page', map: publicProduct, unit: 'products'});
}

/** The collapsed counterpart: one card per model, with today's brand page while the RPC does not exist yet.
 * @returns {ReturnType<typeof readBrandPage>} */
export function readBrandModelsPage(config, brand, query = {}, fetcher = fetch) {
  return withFallback(config, 'jwl_brand_models_page', () => brandPage(config, brand, query, fetcher, {fn: 'jwl_brand_models_page', map: publicModelRow, unit: 'models', feature: 'jwl_brand_models_page'}), () => readBrandPage(config, brand, query, fetcher));
}

async function brandPage(config, brand, query, fetcher, source) {
  if(!slugPattern.test(brand))throw new Error('Invalid brand page identity');
  const params = new URLSearchParams({p_brand:brand,p_page:String(integer(query.page,1,10000)),p_page_size:String(integer(query.pageSize,12,CATALOG_PAGE_SIZE))});
  const response=await get(config,`/rest/v1/rpc/${source.fn}`,params,fetcher,{feature:source.feature});
  if(!response.ok)throw new Error(`Brand page read failed (${response.status})`);
  const data=await response.json();
  if(!data||!Array.isArray(data.items)||!Array.isArray(data.collections)||data.collections.length>200||!Array.isArray(data.brands)||data.brands.length>500)throw new Error('Invalid brand page response');
  for(const field of ['total','page','pageSize','pages'])if(!Number.isSafeInteger(data[field])||data[field]<0)throw new Error('Invalid brand page pagination');
  if(data.pageSize<1||data.pageSize>CATALOG_PAGE_SIZE||data.pages!==Math.ceil(data.total/data.pageSize)||data.page<1||data.page>Math.max(1,data.pages)||data.items.length>data.pageSize||data.items.some(row=>row.brand_slug!==brand))throw new Error('Invalid brand page pagination');
  const items=data.items.map(source.map);
  if(data.collections.some(r=>!r||!slugPattern.test(r.collection_slug)||typeof r.collection_ar!=='string'||typeof r.collection_en!=='string'))throw new Error('Invalid collection response');
  const brands=publishedBrands(data.brands);
  const target=data.brand===null?undefined:publishedBrands([data.brand])[0];
  if(target&&target.slug!==brand)throw new Error('Invalid brand page identity');
  return {result:{items,total:data.total,page:data.page,pageSize:data.pageSize,pages:data.pages,unit:source.unit},collections:collectionOptions(brand, data.collections),brands,brand:target};
}
