// A product page's facts as readable groups: the variant's own specs first, then any fact that only its
// generated summary states. Nothing is invented: every label and value comes from the published row.
import { westernNumbers } from '../i18n/display-numbers.mjs';

// The labels scripts/catalog-intake/enrich.mjs writes into a generated summary, as [Arabic, English].
const SUMMARY_LABELS = {
  material: ['المادة', 'Material'], diameter: ['القطر', 'Diameter'], dimensions: ['الأبعاد', 'Dimensions'], color: ['اللون', 'Color'],
  movement: ['آلية الحركة', 'Movement'], calibre: ['العيار', 'Calibre'], water_resistance: ['مقاومة الماء', 'Water resistance'],
  finish: ['التشطيب', 'Finish'], logo_material: ['مادة الشعار', 'Logo material'],
  compatible_strap_material: ['مادة شريط الحزام المتوافق', 'Compatible belt strap material'],
  belt_included: ['الحزام مرفق', 'Belt included'], strap_included: ['شريط الحزام مرفق', 'Belt strap included'],
  buckle_included: ['مشبك الحزام مرفق', 'Belt buckle included'],
};
// The spec kinds that already state a summary fact, so it is not shown twice.
const COVERED_BY = {
  material: ['material'], diameter: ['diameter', 'case_diameter', 'case_size'], dimensions: ['dimensions'], color: ['colour', 'color', 'dial'],
  movement: ['movement'], calibre: ['calibre'], water_resistance: ['water_resistance'],
};
// "<brand>[, <collection> collection]. Reference: <ref>.[ <facts>.]" and its Arabic twin, as enrich.mjs writes them.
const SUMMARY = {
  en: { pattern: /^.+?\. Reference: (\S+?)\.(?: (.+)\.)?$/s, separator: '; ' },
  ar: { pattern: /^.+?\. المرجع: (\S+?)\.(?: (.+)\.)?$/s, separator: '؛ ' },
  fr: { pattern: /^.+?\. Référence: (\S+?)\.(?: (.+)\.)?$/s, separator: '; ' },
  es: { pattern: /^.+?\. Referencia: (\S+?)\.(?: (.+)\.)?$/s, separator: '; ' },
};
const SUMMARY_LABELS_I18N = {
  ar: Object.fromEntries(Object.entries(SUMMARY_LABELS).map(([key, labels]) => [labels[0], key])),
  en: Object.fromEntries(Object.entries(SUMMARY_LABELS).map(([key, labels]) => [labels[1], key])),
  fr: {material: 'Matière', diameter: 'Diamètre', dimensions: 'Dimensions', color: 'Couleur', movement: 'Mouvement', calibre: 'Calibre', water_resistance: 'Étanchéité', finish: 'Finition', logo_material: 'Matière du logo', compatible_strap_material: 'Matière du bracelet compatible', belt_included: 'Ceinture incluse', strap_included: 'Bracelet inclus', buckle_included: 'Boucle incluse'},
  es: {material: 'Material', diameter: 'Diámetro', dimensions: 'Dimensiones', color: 'Color', movement: 'Movimiento', calibre: 'Calibre', water_resistance: 'Resistencia al agua', finish: 'Acabado', logo_material: 'Material del logotipo', compatible_strap_material: 'Material de la correa compatible', belt_included: 'Cinturón incluido', strap_included: 'Correa incluida', buckle_included: 'Hebilla incluida'},
};
const TECHNICAL = new Set(['movement', 'calibre', 'power_reserve', 'water_resistance']);
const DESIGN = new Set(['diameter', 'case_diameter', 'case_size', 'material', 'dial', 'colour', 'color', 'bracelet', 'bracelet_material',
  'dimensions', 'weight', 'lining', 'closure', 'metallic_hardware', 'leather_type', 'size', 'ring_size', 'bracelet_size', 'bag_size',
  'finish', 'logo_material', 'compatible_strap_material', 'belt_included', 'strap_included', 'buckle_included']);
const ARABIC = /[؀-ۿ]/;
const ARABIC_FACT_VALUES = new Map([
  ['yellow rolesor - combination of oystersteel and yellow gold', 'روليسور أصفر، مزيج من فولاذ أويستر والذهب الأصفر'],
  ['everose rolesor - combination of oystersteel and everose gold', 'روليسور إيفروز، مزيج من فولاذ أويستر وذهب إيفروز الوردي'],
  ['white rolesor - combination of oystersteel and white gold', 'روليسور أبيض، مزيج من فولاذ أويستر والذهب الأبيض'],
  ['rolesium - combination of oystersteel and platinum', 'روليسيوم، مزيج من فولاذ أويستر والبلاتين'],
  ['oystersteel', 'فولاذ أويستر'],
  ['rlx titanium', 'تيتانيوم آر إل إكس'],
  ['18 ct yellow gold', 'ذهب أصفر عيار 18 قيراطًا'],
  ['18 ct white gold', 'ذهب أبيض عيار 18 قيراطًا'],
  ['18 ct everose gold', 'ذهب إيفروز الوردي عيار 18 قيراطًا'],
  ['18-carat pink gold', 'ذهب وردي عيار 18 قيراطًا'],
  ['platinum', 'بلاتين'],
  ['perpetual, mechanical, self-winding', 'حركة ميكانيكية ذاتية التعبئة'],
  ['perpetual, mechanical chronograph, self-winding', 'حركة كرونوغراف ميكانيكية ذاتية التعبئة'],
  ['perpetual, mechanical, self-winding, dual time zones, annual calendar', 'حركة ميكانيكية ذاتية التعبئة بتوقيتين وتقويم سنوي'],
  ['perpetual, mechanical, self-winding, gmt function', 'حركة ميكانيكية ذاتية التعبئة مع وظيفة التوقيت المزدوج'],
  ['manual winding', 'تعبئة يدوية'],
  ['stainless steel', 'فولاذ مقاوم للصدأ'],
  ['cowhide leather', 'جلد بقري'],
  ['calfskin leather', 'جلد عجل'],
  ['calfskin', 'جلد عجل'],
  ['calf', 'جلد عجل'],
  ['saffiano leather', 'جلد سافيانو'],
  ['re-nylon', 'ري نايلون'],
  ['supple grained calf', 'جلد عجل محبّب مرن'],
  ['soft grained calf', 'جلد عجل محبّب ناعم'],
  ['fine grained calf', 'جلد عجل دقيق التحبيب'],
  ['grained calf', 'جلد عجل محبّب'],
  ['nappa calf', 'جلد عجل نابا'],
  ['shiny calf', 'جلد عجل لامع'],
  ['smooth calf', 'جلد عجل أملس'],
  ['satin calf', 'جلد عجل بلمسة ساتان'],
  ['soft calfskin', 'جلد عجل ناعم'],
  ['supple calfskin', 'جلد عجل مرن'],
  ['mellow nappa lambskin', 'جلد حمل نابا ناعم'],
  ['featherlight nappa lambskin', 'جلد حمل نابا فائق الخفة'],
  ['laminated lambskin', 'جلد حمل بلمسة مغلّفة'],
  ['lambskin leather', 'جلد حمل'],
  ['suede', 'جلد شمواه'],
  ['nubuck', 'جلد نوبوك'],
  ['raffia', 'رافيا'],
  ['raffia-effect yarn', 'خيوط بمظهر الرافيا'],
  ['polyester canvas with inside coating', 'نسيج بوليستر بطبقة داخلية'],
  ['recycled polyester canvas', 'نسيج بوليستر معاد التدوير'],
  ['100% polyamide canvas made with 100% recycled fibers', 'نسيج بولي أميد مصنوع بالكامل من ألياف معاد تدويرها'],
  ['polyamide fabric with a minimum of 70% recycled fibers, with interior coating', 'نسيج بولي أميد يحتوي على 70% على الأقل من الألياف المعاد تدويرها، مع طبقة داخلية'],
  ['black', 'أسود'], ['white', 'أبيض'], ['blue', 'أزرق'],
  ['green', 'أخضر'], ['pink', 'وردي'], ['red', 'أحمر'],
  ['beige', 'بيج'], ['brown', 'بني'], ['grey', 'رمادي'],
  ['gray', 'رمادي'], ['silver', 'فضي'], ['gold', 'ذهبي'],
  ['onyx', 'عقيق أسود'], ['mother-of-pearl', 'عرق اللؤلؤ'],
  ['white mother-of-pearl', 'عرق لؤلؤ أبيض'], ['black mother-of-pearl', 'عرق لؤلؤ أسود'],
  ['diamond-paved', 'مرصّع بالكامل بالألماس'], ['diamonds', 'ألماس'],
  ['carnelian', 'عقيق أحمر'], ['malachite', 'مالاكيت'], ['turquoise', 'فيروز'],
  ['tiger’s eye', 'عين النمر'], ["tiger's eye", 'عين النمر'],
  ['slate', 'رمادي أردوازي'], ['champagne-colour', 'بلون الشمبانيا'],
  ['rosé-colour', 'وردي فاتح'], ['chocolate', 'بني شوكولاتي'],
  ['bright black', 'أسود لامع'], ['bright blue', 'أزرق لامع'],
  ['dark grey', 'رمادي داكن'], ['mint green', 'أخضر نعناعي'],
  ['olive green', 'أخضر زيتوني'], ['aubergine', 'أرجواني باذنجاني'],
  ['mocha', 'بني موكا'], ['clay', 'طيني'], ['taupe', 'رمادي مائل للبني'],
  ['burgundy', 'عنّابي'], ['dark burgundy', 'عنّابي داكن'],
  ['green ombré', 'أخضر متدرّج'], ['blue ombré', 'أزرق متدرّج'],
  ['intense white', 'أبيض ناصع'], ['intense black', 'أسود حالك'],
  ['dark khaki', 'كاكي داكن'], ['khaki', 'كاكي'], ['pecan', 'بني بلون جوز البيكان'],
  ['cognac', 'بني كونياك'], ['deep navy', 'كحلي داكن'], ['lichen', 'أخضر رمادي بلون الأشنات'],
  ['paper', 'أبيض ورقي'], ['caramel', 'بني كراميل'], ['anthracite', 'رمادي فحمي'],
  ['olive', 'زيتوني'], ['polyamide canvas with inner coating', 'نسيج بولي أميد بطبقة داخلية'],
  ['russian leather (cowhide)', 'جلد روسي من جلد البقر'],
  ['recycled polyamide canvas with inside coating', 'نسيج بولي أميد معاد التدوير بطبقة داخلية'],
  ['canvas with straw effect', 'نسيج بمظهر القش'], ['grained nubuck', 'جلد نوبوك محبّب'],
  ['raffia/calf', 'رافيا وجلد عجل'], ['canvas/suede', 'نسيج كانفاس وجلد شمواه'],
  ['suede/calf', 'جلد شمواه وجلد عجل'], ['smooth calf/woven nappa', 'جلد عجل أملس وجلد نابا منسوج'],
  ['iraca palm/calf', 'ألياف نخيل إيراكا وجلد عجل'],
  ['perpetual، ميكانيكية، ذاتية التعبئة، وظيفة gmt', 'حركة ميكانيكية ذاتية التعبئة مع وظيفة التوقيت المزدوج'],
  ['perpetual، ميكانيكية، ذاتية التعبئة', 'حركة ميكانيكية ذاتية التعبئة'],
  ['dark chestnut', 'بني كستنائي داكن'],
  ['classic calf', 'جلد عجل كلاسيكي'],
  ['classic calfskin', 'جلد عجل كلاسيكي'],
]);

const number = new Intl.NumberFormat('en', {maximumFractionDigits: 6});

export function reviewedArabicFact(value) {
  const text = westernNumbers(value).trim().toLowerCase().replace(/\.$/, '');
  const fixed = ARABIC_FACT_VALUES.get(text);
  if (fixed) return fixed;
  const diamondSuffix = ' set with diamonds';
  if (text.endsWith(diamondSuffix)) {
    const base = ARABIC_FACT_VALUES.get(text.slice(0, -diamondSuffix.length));
    if (base) return `مرصّع بالألماس، ${base}`;
  }
  if (text.includes('،')) {
    const parts = text.split('،').map((part) => part.trim());
    const translated = parts.map((part) => /[a-z]/i.test(part) ? ARABIC_FACT_VALUES.get(part) : part);
    if (translated.every(Boolean)) return translated.join('، ');
  }
  const measurement = /^(\d+(?:\.\d+)?) (mm|cm|in)$/.exec(text);
  if (measurement) {
    const units = {mm: 'مم', cm: 'سم', in: 'بوصة'};
    return `${number.format(Number(measurement[1]))} ${units[measurement[2]]}`;
  }
  const resistance = /^waterproof to ([\d,]+) metres \/ [\d,]+ feet(, helium escape valve)?$/.exec(text);
  if (resistance) {
    const metres = number.format(Number(resistance[1].replaceAll(',', '')));
    return `مقاومة للماء حتى ${metres} متر${resistance[2] ? '، مع صمام لتنفيس الهيليوم' : ''}`;
  }
}

/** The facts a generated summary states, in its order; undefined when the summary is not one (free text is kept as written). */
export function summaryFacts(locale, product) {
  const {pattern, separator} = SUMMARY[locale];
  const match = pattern.exec(product.summary[locale] ?? '');
  if (!match || match[1] !== product.reference) return undefined;
  const byLabel = new Map(Object.entries(SUMMARY_LABELS_I18N[locale]).map(([label, key]) => [label, key]));
  const facts = [];
  for (const part of match[2] ? match[2].split(separator) : []) {
    const at = part.indexOf(': ');
    const key = at > 0 ? byLabel.get(part.slice(0, at)) : undefined;
    if (key && !facts.some((f) => f.kind === key)) facts.push({kind: key, label: part.slice(0, at), value: part.slice(at + 2)});
    // A value that itself contains the separator continues the previous fact.
    else if (facts.length) facts[facts.length - 1].value += separator + part;
    else return undefined;
  }
  // An Arabic-page value with no Arabic letters is the English source text, marked as such.
  return facts.map((f) => {
    if (locale !== 'ar') return {...f, ...(locale === 'fr' || locale === 'es' ? {lang: locale} : {})};
    const value = reviewedArabicFact(f.value);
    return value ? {...f, value} : ARABIC.test(f.value) ? f : {...f, lang: 'en'};
  });
}

/**
 * Design, technical and other facts of one variant, each group only when it has a fact. `label` resolves a
 * kind's display label (the reviewed translation when known). `intro` is a summary that is not generated from
 * facts, shown as written; a generated summary is never repeated, since its facts are in the groups.
 * @param {'ar' | 'en' | 'fr' | 'es'} locale
 * @param {{reference: string, summary: Record<string, string>, specs: {kind: string, label: Record<string, string>, value: Record<string, string>, valueLang?: string}[]}} product
 * @param {(kind: string, fallback: Record<string, string>) => string} [label]
 * @returns {{intro: string | undefined, groups: {key: 'design' | 'technical' | 'other', facts: {kind: string, label: string, value: string, lang?: 'en' | 'fr' | 'es'}[]}[]}}
 */
export function productFacts(locale, product, label = (kind, fallback) => fallback[locale] ?? fallback.en) {
  const facts = product.specs.map((s) => {
    const value = locale === 'ar' ? reviewedArabicFact(s.value.ar) : undefined;
    const text = value ?? s.value[locale] ?? s.value.en;
    const lang = value ? undefined : s.value[locale] ? (locale === 'en' ? undefined : locale) : s.valueLang ?? 'en';
    return {kind: s.kind, label: label(s.kind, s.label), value: text, ...(s.measurements ? {measurements: s.measurements} : {}), lang};
  });
  const extra = summaryFacts(locale, product);
  const kinds = new Set(facts.map((f) => f.kind));
  for (const f of extra ?? []) {
    if (!(COVERED_BY[f.kind] ?? [f.kind]).some((k) => kinds.has(k))) facts.push({...f, label: label(f.kind, {[locale]: f.label})});
  }
  const group = (kind) => (TECHNICAL.has(kind) ? 'technical' : DESIGN.has(kind) ? 'design' : 'other');
  const groups = ['design', 'technical', 'other'].map((key) => ({key, facts: facts.filter((f) => group(f.kind) === key)})).filter((g) => g.facts.length);
  return {intro: extra ? undefined : product.summary[locale] ?? product.summary.en, groups};
}

// Values and order confirmed for these exact variants against named dimensions.
const REVIEWED_DIMENSIONS = new Map([
  ['A538HHBX07-0018', ['15', '21', '22.5']],
  ['A120HPLX04-9003', ['26', '13', '10']],
  ['A510P60X96-1160', ['24', '16.5', '10.5']],
]);
const MEASUREMENT_LABELS = {
  width: ['العرض', 'Width', 'Largeur', 'Anchura'],
  height: ['الارتفاع', 'Height', 'Hauteur', 'Altura'],
  length: ['الطول', 'Length', 'Longueur', 'Longitud'],
  depth: ['العمق', 'Depth', 'Profondeur', 'Profundidad'],
};
const FIT_HIGHLIGHT_KINDS = new Set([
  'case_length', 'case_width', 'case_diameter', 'case_thickness', 'case_measurement',
  'shoe_size', 'boot_shaft_height', 'sole_height', 'chain_length',
]);
const HIGHLIGHT_KINDS = new Set([
  ...FIT_HIGHLIGHT_KINDS, 'material', 'leather_type', 'diameter', 'case_size', 'dial',
  'bracelet_material', 'bracelet_size', 'ring_size', 'closure', 'movement', 'water_resistance',
  'stone', 'gemstone', 'metal', 'bracelet_width',
]);

export function productHighlights(locale, product, facts) {
  const all = facts.groups.flatMap(({facts: group}) => group);
  const dimensionFact = all.find(({kind}) => kind === 'dimensions');
  const dimensions = dimensionFact?.value;
  const labelled = /^(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?) cm \(width x height x (length|depth)\)$/i.exec(dimensions ?? '');
  const named = /^(\d+(?:\.\d+)?)\s*(in|cm)\s*\(L(?: - measured at the base of the bag)?\)\s*[x×]\s*(\d+(?:\.\d+)?)\s*\2\s*\(H\)\s*[x×]\s*(\d+(?:\.\d+)?)\s*\2\s*\(W\)$/i.exec(dimensions ?? '');
  let measures;
  let unitCode = 'cm';
  const reviewed = REVIEWED_DIMENSIONS.get(product.reference);
  const stored = /^(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(?:cm|سم)$/i.exec(dimensions ?? '');
  const saved = dimensionFact?.measurements;
  if (saved && (saved.unit === 'cm' || saved.unit === 'in')) {
    unitCode = saved.unit;
    measures = Object.fromEntries(Object.keys(MEASUREMENT_LABELS).flatMap((key) =>
      typeof saved[key] === 'number' && Number.isFinite(saved[key]) && saved[key] > 0
        ? [[key, saved[key]]] : [],
    ));
  } else if (stored && reviewed?.every((n, i) => Number(n) === Number(stored[i + 1]))) {
    measures = {width: reviewed[0], height: reviewed[1], depth: reviewed[2]};
  } else if (named) {
    measures = {length: named[1], height: named[3], width: named[4]};
    unitCode = named[2].toLowerCase();
  } else if (labelled) {
    // Historical intake formatted both «Length» and «Depth» as length.
    // Width and height still carry their original source meanings.
    measures = {width: labelled[1], height: labelled[2]};
    if (labelled[4].toLowerCase() === 'depth') measures.depth = labelled[3];
  }
  const relevant = all.filter(({kind, value, lang}) =>
    HIGHLIGHT_KINDS.has(kind) && value && (locale !== 'ar' || (lang !== 'en' && ARABIC.test(value))),
  );
  const highlights = [
    ...relevant.filter(({kind}) => FIT_HIGHLIGHT_KINDS.has(kind)),
    ...relevant.filter(({kind}) => !FIT_HIGHLIGHT_KINDS.has(kind)),
  ].slice(0, 4);
  if (!measures) return highlights;

  const index = ({ar: 0, en: 1, fr: 2, es: 3})[locale];
  const unit = locale === 'ar' ? (unitCode === 'in' ? 'بوصة' : 'سم') : unitCode;
  return [
    ...highlights,
    ...Object.entries(measures).map(([kind, value]) => ({
      kind,
      label: MEASUREMENT_LABELS[kind][index],
      value: kind === 'height' && typeof saved?.height_alternate === 'number'
        && Number.isFinite(saved.height_alternate) && saved.height_alternate > 0
        ? `${number.format(Number(value))} / ${number.format(saved.height_alternate)} ${unit}`
        : `${number.format(Number(value))} ${unit}`,
      lang: locale === 'en' ? undefined : locale,
    })),
  ];
}
