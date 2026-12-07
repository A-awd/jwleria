import type { Locale, LocalizedText } from '../contracts/catalog';
import { withBrand } from '../components/inquiry-message.mjs';
import { catalogLocale, locales } from './locales.mjs';
import { fr, es } from './romance';

export { catalogLocale, isLocale, locales } from './locales.mjs';
export const dirOf = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');
export const href = (l: Locale, path = '/') => `/${l}${path.startsWith('/') ? path : `/${path}`}`;
export const localeParams = () => locales.map((locale) => ({ params: { locale } }));
export const localized = (text: LocalizedText, l: Locale) => text[l] ?? text.en;
export const localizedLang = (text: LocalizedText, locale: Locale, source?: Locale): Locale | undefined => {
  if (text[locale] !== undefined) return locale === 'en' ? undefined : locale;
  return locale === 'ar' ? source : 'en';
};
export const ogLocale: Record<Locale, string> = { ar: 'ar_SA', en: 'en_GB', fr: 'fr_FR', es: 'es_ES' };

// Option counts use each noun's correct Arabic form: واحد/مثنى for 1–2, plural for 3–10, singular from 11.
type ArabicForms = readonly [one: string, two: string, few: string, many: string, other: string];
const AR_COUNTS: Record<string, ArabicForms> = {
  // A dial is not always a colour (stone, meteorite, paved), so Arabic counts dial options, as English counts dials.
  dial: ['خيار ميناء واحد', 'خيارا ميناء', 'خيارات ميناء', 'خيار ميناء', 'خيار ميناء'],
  bracelet: ['سوار واحد', 'سواران', 'أساور', 'سوارًا', 'سوار'],
  bracelet_material: ['مادة سوار واحدة', 'مادتا سوار', 'مواد سوار', 'مادة سوار', 'مادة سوار'],
  colour: ['لون واحد', 'لونان', 'ألوان', 'لونًا', 'لون'],
  size: ['مقاس واحد', 'مقاسان', 'مقاسات', 'مقاسًا', 'مقاس'],
  case_size: ['قطر واحد', 'قطران', 'أقطار', 'قطرًا', 'قطر'],
  model_size: ['حجم موديل واحد', 'حجما موديل', 'أحجام موديل', 'حجم موديل', 'حجم موديل'],
  option: ['خيار واحد', 'خياران', 'خيارات', 'خيارًا', 'خيار'],
};
const EN_COUNTS: Record<string, readonly [one: string, other: string]> = {
  dial: ['dial', 'dials'], bracelet: ['bracelet', 'bracelets'], bracelet_material: ['bracelet material', 'bracelet materials'], colour: ['colour', 'colours'], size: ['size', 'sizes'],
  ring_size: ['ring size', 'ring sizes'], bracelet_size: ['bracelet size', 'bracelet sizes'], bag_size: ['bag size', 'bag sizes'],
  case_size: ['case diameter', 'case diameters'], model_size: ['model size', 'model sizes'], option: ['option', 'options'],
};
const countKind = (kind: string, table: Record<string, unknown>) => {
  const k = kind === 'color' ? 'colour' : kind;
  return k in table ? k : /^(?:ring|bracelet|bag)_size$/.test(k) && 'size' in table ? 'size' : 'option';
};
const AR_MODELS: ArabicForms = ['طراز واحد', 'طرازان', 'طرازات', 'طرازًا', 'طراز'];
const arabicPlural = ([one, two, few, many, other]: ArabicForms, n: number) => {
  const tens = n % 100;
  return n === 1 ? one : n === 2 ? two : tens >= 3 && tens <= 10 ? `${n} ${few}` : tens >= 11 ? `${n} ${many}` : `${n} ${other}`;
};
export const arabicCount = (kind: string, n: number) => arabicPlural(AR_COUNTS[countKind(kind, AR_COUNTS)], n);
export function englishCount(kind: string, n: number) {
  const [one, other] = EN_COUNTS[countKind(kind, EN_COUNTS)];
  return `${n} ${n === 1 ? one : other}`;
}

const ar = {
  langName: 'العربية',
  changeLanguage: 'اختيار اللغة',
  pagination: { label: 'صفحات المنتجات', prev: 'السابق', next: 'التالي', count: (n: number, total: number) => `الصفحة ${n} من ${total}` },
  campaign: {
    catalogue: 'تصفّح الكتالوج', brands: 'تصفّح العلامات',
    play: 'تشغيل العرض التلقائي للعلامات', pause: 'إيقاف العرض التلقائي للعلامات',
    prev: 'العلامة السابقة', next: 'العلامة التالية', pauseStrip: 'إيقاف حركة العلامات', playStrip: 'تشغيل حركة العلامات',
    ivoryJacket: 'جاكيت بلون عاجي', hammockBag: 'حقيبة هاموك', lePliageBag: 'حقيبة لو بلياج وان',
  },
  skip: 'الانتقال إلى المحتوى',
  tagline: 'مختارات من عالم الفخامة',
  nav: { brands: 'العلامات', categories: 'الفئات', catalog: 'الكتالوج', about: 'عن Jwleria' },
  menu: 'القائمة',
  search: 'بحث',
  contact: 'التواصل معنا',
  whatsapp: { contact: 'التواصل عبر واتساب', pending: 'قيد التجهيز', pendingDescription: 'سيتاح التواصل المباشر فور تجهيز رقم واتساب.' },
  findPiece: {
    label: 'الاستفسار عن قطعة',
    prompt: 'إذا لم تجد القطعة المطلوبة، أرسل لنا عبر الواتس لنتحقق لك.',
    message: 'مرحبًا، أبحث عن قطعة لم أجدها في موقع جيولريا. هل يمكنكم التحقق من توفرها؟',
    pending: 'واتساب قيد التجهيز',
  },
  cta: 'التواصل عبر واتساب لمعرفة السعر',
  preview: 'عرض تجريبي',
  previewNote: 'صورة توضيحية مولَّدة لأغراض المعاينة، وليست منتجاً حقيقياً.',
  reference: 'المرجع',
  viewAll: 'عرض الكل',
  hero: {
    eyebrow: '',
    title: 'الفخامة، بكل تفاصيلها',
    lead: 'دليل العلامات العالمية ومختارات من القطع، والتفاصيل عبر واتساب.',
    primary: 'العلامات',
    secondary: 'المختارات',
  },
  brands: {
    title: 'دليل العلامات',
    viewProducts: 'عرض كل المنتجات',
    lead: 'أسماء من الفخامة الكلاسيكية والميسّرة والمعاصرة. ظهور الاسم لا يعني توفّر قطعه.',
    all: 'الكل',
    count: (n: number) => `${n} علامة`,
    ownTitle: 'مختاراتنا',
    ownLead: 'قطع للمعاينة من مختاراتنا الخاصة.',
    pendingTitle: 'المختارات قيد الإعداد',
    pendingText: 'لا توجد قطع معروضة لهذه العلامة حالياً.',
    official: 'موقع العلامة الرسمي',
    ask: 'الاستفسار عن هذه العلامة',
    sameTier: 'من الفئة نفسها',
    back: 'العودة إلى الدليل',
  },
  tiers: { luxury: 'الفخامة العليا', accessible: 'الفخامة الميسّرة', contemporary: 'المعاصر' },
  categories: { title: 'القطع حسب الفئة', lead: 'من الساعات إلى الملابس والأقلام.', empty: 'لا توجد قطع معروضة في هذه الفئة بعد.', browse: 'استكشف الفئة', other: 'فئات أخرى', byBrand: 'تصفية حسب العلامة', allBrands: 'كل العلامات' },
  latest: { title: 'أحدث المختارات', lead: 'أحدث القطع المعروضة من الأزياء والساعات والمجوهرات.' },
  inquiryBand: { title: 'تفاصيل القطع عبر واتساب', text: 'الاستفسار عن السعر والتوفر متاح عبر واتساب بمرجع القطعة أو صورتها.' },
  catalog: {
    title: 'الكتالوج',
    lead: 'جميع القطع المعروضة حالياً.',
    q: 'البحث بالاسم أو رمز جيولريا أو المرجع',
    category: 'الفئة',
    any: 'كل الفئات',
    brand: 'العلامة',
    anyCollection: 'كل المجموعات',
    apply: 'عرض النتائج',
    clear: 'مسح',
    results: (n: number) => `${n} قطعة`,
    models: (n: number) => arabicPlural(AR_MODELS, n),
    none: 'لا توجد قطع مطابقة.',
    noscript: 'البحث والتصفية متاحان دون جافاسكربت.',
  },
  product: {
    details: 'التفاصيل',
    collection: 'المجموعة',
    category: 'الفئة',
    confirm: 'راسلنا لمعرفة السعر والتوفر.',
    jwleriaCode: 'رمز جيولريا',
    modelNumber: 'رقم الموديل لدى العلامة',
    officialPage: 'عرض المنتج على موقع العلامة',
    gallery: {
      role: 'عرض صور متتابع',
      prev: 'الصورة السابقة',
      next: 'الصورة التالية',
      go: (n: number, m: number) => `الصورة ${n} من ${m}`,
      count: (n: number | string, m: number | string) => `${n} / ${m}`,
      pause: 'إيقاف العرض التلقائي',
      play: 'تشغيل العرض التلقائي',
    },
    related: 'مختارات أخرى',
    browseMore: 'تصفّح المزيد من القطع',
    dataLanguage: '',
    views: ['المشهد الكامل', 'تفصيل', 'تفصيل قريب'],
    how: 'طريقة الاستفسار',
    noPhoto: 'لا توجد صورة معتمدة لهذا المرجع بعد.',
    // Another variant's photograph is named with its own reference and size, and never presented as this one.
    representative: { before: 'صورة المرجع ', middle: '، معروضة لهذا الطراز، وليست صورة للمرجع المحدد ', end: '.' },
    groups: { identity: 'التعريف بالقطعة', design: 'التصميم والمواد', technical: 'التفاصيل التقنية', other: 'تفاصيل أخرى' } as Record<string, string>,
    specs: 'المواصفات',
    message: 'تذكر الرسالة المرجع المحدد:',
    // Shown on the gallery the moment a variant is chosen, until its own block arrives (decision 0019).
    photoLoading: 'جارٍ تحميل صورة المرجع {ref}',
    photoMissing: 'لا توجد صورة معتمدة للمرجع {ref} بعد.',
    // The largest approved file, named by its real size: the most detail that exists, not unlimited zoom.
    fullSize: (w: number, h: number) => `فتح بالحجم الكامل (${w} × ${h} بكسل)`,
    sourceClipped: 'لقطة جزئية: الصورة الأصلية لا تُظهر المنتج كاملًا.',
    sourceClippedShort: 'لقطة جزئية',
  },
  sizes: { title: 'مقاسات هذا الطراز', details: 'ما يختلف بين المقاسات', separator: '، ' },
  variants: {
    group: 'خيارات هذا الطراز',
    kinds: { dial: 'الميناء', bracelet: 'السوار', bracelet_material: 'مادة السوار', colour: 'اللون', color: 'اللون', size: 'المقاس', ring_size: 'مقاس الخاتم', bracelet_size: 'مقاس السوار', bag_size: 'مقاس الحقيبة', case_size: 'قطر العلبة', model_size: 'حجم الموديل' } as Record<string, string>,
    count: arabicCount,
    // Values made only in other sizes, listed apart under the selected size's choices.
    otherSizes: 'بمقاسات أخرى',
    // One notice after a choice that also changed another option; {label} and {value} are filled in the page.
    changed: 'تغيّر {label} إلى {value}.',
    showing: (ref: string) => `تم عرض المرجع ${ref}`,
    partial: (shown: number, total: number) => `يُعرض ${shown} من أصل ${total} من خيارات هذا الطراز.`,
    // Every change text the media migrations accept. The two background-removal texts (decision 0015) add «إزالة الخلفية»
    // to the reviewed wording of the first two; they passed a technical language review on 2026-11-01.
    // The two white-square texts (decision 0022) add «ووضع المنتج على خلفية بيضاء مربعة» («placing the product on a square white
    // background») after the removal, in the same verbal-noun form.
    credit: { photo: 'الصورة', quote: ['«', '»'] as [string, string], source: 'المصدر', changes: 'التعديلات', changed: { 'resized and converted to WebP': 'تغيير الحجم والتحويل إلى WebP', 'converted to WebP': 'التحويل إلى WebP', 'background removed, resized and converted to WebP': 'إزالة الخلفية وتغيير الحجم والتحويل إلى WebP', 'background removed and converted to WebP': 'إزالة الخلفية والتحويل إلى WebP', 'background removed, placed on a square white background, resized and converted to WebP': 'إزالة الخلفية ووضع المنتج على خلفية بيضاء مربعة وتغيير الحجم والتحويل إلى WebP', 'background removed, placed on a square white background and converted to WebP': 'إزالة الخلفية ووضع المنتج على خلفية بيضاء مربعة والتحويل إلى WebP' } as Record<string, string> },
  },
  dialog: {
    title: 'الاستفسار عبر واتساب',
    explain: 'هذه نسخة معاينة. لم يُربط رقم واتساب بعد، لذلك لن تُرسل أي رسالة. نص الاستفسار مع المرجع متاح للنسخ.',
    label: 'نص الاستفسار',
    copy: 'نسخ الاستفسار',
    copied: 'تم النسخ.',
    failed: 'تعذّر النسخ التلقائي. النص متاح للنسخ اليدوي.',
    close: 'إغلاق',
    general: 'مرحباً، أود الاستفسار عن مختارات Jwleria.',
    product: (name: string, ref: string, brand?: string) => `مرحباً، أود معرفة السعر والتوفر لهذه القطعة: ${withBrand(name, brand)} — المرجع ${ref}`,
    brand: (name: string) => `مرحباً، أود الاستفسار عن ${name}.`,
  },
  footer: {
    rights: 'أسماء العلامات التجارية ملك لأصحابها. Jwleria جهة مستقلة، غير تابعة لهذه العلامات ولا تمثلها.',
    preview: 'نسخة معاينة غير منشورة. الصور الحالية توضيحية مولَّدة.',
    instagram: 'إنستغرام',
    tiktok: 'تيك توك',
    email: 'البريد الإلكتروني',
  },
  about: {
    title: 'عن Jwleria',
    lead: 'مساحة لاستكشاف مختارات من الساعات والمجوهرات والحقائب والأزياء، والاستفسار عن تفاصيلها عبر واتساب.',
    stepsTitle: 'طريقة الاستفسار',
    steps: ['اختيار القطعة من الكتالوج، أو مشاركة صورتها ومرجعها عبر واتساب.', 'التحقق من التوفر وتفاصيل الطلب.', 'تأكيد جميع التفاصيل قبل أي التزام.'],
    whyTitle: 'لماذا لا نعرض الأسعار',
    why: 'يختلف التوفر والتكلفة النهائية لكل طلب، لذلك نؤكدهما في المحادثة بدلاً من عرض أرقام قد لا تكون دقيقة.',
    sellerTitle: 'بيانات البائع والسياسات',
    seller: 'تُعرض بيانات البائع والسياسات النظامية هنا عند اعتمادها.',
    contactTitle: 'التواصل',
    contact: 'قناة التواصل عبر واتساب قيد الإعداد في نسخة المعاينة هذه.',
  },
  notFound: { title: 'الصفحة غير موجودة', home: 'العودة إلى الرئيسية' },
};

const en: typeof ar = {
  langName: 'English',
  changeLanguage: 'Choose language',
  pagination: { label: 'Product pages', prev: 'Previous', next: 'Next', count: (n, total) => `Page ${n} of ${total}` },
  campaign: {
    catalogue: 'Explore the catalogue', brands: 'Explore the brands',
    play: 'Play automatic brand slideshow', pause: 'Pause automatic brand slideshow',
    prev: 'Previous brand', next: 'Next brand', pauseStrip: 'Pause brand movement', playStrip: 'Resume brand movement',
    ivoryJacket: 'Ivory jacket', hammockBag: 'Hammock bag', lePliageBag: 'Le Pliage One bag',
  },
  skip: 'Skip to content',
  tagline: 'Selections from the world of luxury',
  nav: { brands: 'Brands', categories: 'Categories', catalog: 'Catalogue', about: 'About' },
  menu: 'Menu',
  search: 'Search',
  contact: 'Contact',
  whatsapp: { contact: 'Contact on WhatsApp', pending: 'Coming soon', pendingDescription: 'Direct contact will be available once the WhatsApp number is ready.' },
  findPiece: {
    label: 'Ask about an item',
    prompt: 'If you can’t find the item you’re looking for, message us on WhatsApp and we’ll check for you.',
    message: 'Hello, I’m looking for an item I couldn’t find on Jwleria. Could you check whether it’s available?',
    pending: 'WhatsApp coming soon',
  },
  cta: 'Contact on WhatsApp for the price',
  preview: 'Preview',
  previewNote: 'Generated illustrative image for preview purposes — not a real product.',
  reference: 'Reference',
  viewAll: 'View all',
  hero: {
    eyebrow: '',
    title: 'Luxury in every detail',
    lead: 'A directory of brands and a selection of pieces, with details on WhatsApp.',
    primary: 'Explore the brands',
    secondary: 'View the edit',
  },
  brands: {
    title: 'The brand directory',
    viewProducts: 'View all products',
    lead: 'Names from classic, accessible and contemporary luxury. A listed name does not imply availability.',
    all: 'All',
    count: (n: number) => `${n} brands`,
    ownTitle: 'Our edit',
    ownLead: 'Preview pieces from our own selection.',
    pendingTitle: 'Selection in preparation',
    pendingText: 'No pieces from this house are currently on view.',
    official: 'Official brand website',
    ask: 'Ask about this house',
    sameTier: 'In the same tier',
    back: 'Back to the directory',
  },
  tiers: { luxury: 'Luxury', accessible: 'Accessible luxury', contemporary: 'Contemporary' },
  categories: { title: 'Browse by category', lead: 'From watches to clothing and pens.', empty: 'No pieces are shown in this category yet.', browse: 'Explore category', other: 'Other categories', byBrand: 'Filter by brand', allBrands: 'All brands' },
  latest: { title: 'Latest in the edit', lead: 'The latest pieces on view across fashion, watches and jewellery.' },
  inquiryBand: { title: 'Item details via WhatsApp', text: 'Price and availability inquiries are available on WhatsApp with the item\'s reference or photo.' },
  catalog: {
    title: 'Catalogue',
    lead: 'Every piece currently on view.',
    q: 'Search by name, Jwleria code or reference',
    category: 'Category',
    any: 'All categories',
    brand: 'Brand',
    anyCollection: 'All collections',
    apply: 'Show results',
    clear: 'Clear',
    results: (n: number) => `${n} pieces`,
    models: (n: number) => `${n} ${n === 1 ? 'model' : 'models'}`,
    none: 'No matching pieces.',
    noscript: 'Search and filters work without JavaScript.',
  },
  product: {
    details: 'Details',
    collection: 'Collection',
    category: 'Category',
    confirm: 'Contact us for price and availability.',
    jwleriaCode: 'Jwleria code',
    modelNumber: 'Brand model number',
    officialPage: 'View on the brand’s website',
    gallery: {
      role: 'carousel',
      prev: 'Previous photograph',
      next: 'Next photograph',
      go: (n: number, m: number) => `Photograph ${n} of ${m}`,
      count: (n: number | string, m: number | string) => `${n} / ${m}`,
      pause: 'Pause the slideshow',
      play: 'Play the slideshow',
    },
    related: 'You may also like',
    browseMore: 'Browse more pieces',
    dataLanguage: '',
    views: ['Full view', 'Detail', 'Close detail'],
    how: 'How to inquire',
    noPhoto: 'No approved photograph of this reference yet.',
    representative: { before: 'Photograph of reference ', middle: ', shown for this model. It is not a photograph of the selected reference ', end: '.' },
    groups: { identity: 'Identification', design: 'Design and materials', technical: 'Technical details', other: 'Other details' } as Record<string, string>,
    specs: 'Specifications',
    message: 'The message names the selected reference:',
    photoLoading: 'Loading the photograph of {ref}',
    photoMissing: 'No approved photograph of {ref} yet.',
    fullSize: (w: number, h: number) => `Open at full size (${w} × ${h} px)`,
    sourceClipped: 'Partial view: the original photograph does not show the whole product.',
    sourceClippedShort: 'Partial view',
  },
  sizes: { title: 'Sizes of this model', details: 'What differs', separator: ' · ' },
  variants: {
    group: 'Options for this model',
    kinds: { dial: 'Dial', bracelet: 'Bracelet', bracelet_material: 'Bracelet material', colour: 'Colour', color: 'Colour', size: 'Size', ring_size: 'Ring size', bracelet_size: 'Bracelet size', bag_size: 'Bag size', case_size: 'Case diameter', model_size: 'Model size' },
    count: englishCount,
    otherSizes: 'In other sizes',
    changed: '{label} changed to {value}.',
    showing: (ref: string) => `Showing reference ${ref}`,
    partial: (shown: number, total: number) => `Showing ${shown} of ${total} options of this model.`,
    credit: { photo: 'Photo', quote: ['“', '”'] as [string, string], source: 'Source', changes: 'Changes', changed: { 'resized and converted to WebP': 'resized and converted to WebP', 'converted to WebP': 'converted to WebP', 'background removed, resized and converted to WebP': 'background removed, resized and converted to WebP', 'background removed and converted to WebP': 'background removed and converted to WebP', 'background removed, placed on a square white background, resized and converted to WebP': 'background removed, placed on a square white background, resized and converted to WebP', 'background removed, placed on a square white background and converted to WebP': 'background removed, placed on a square white background and converted to WebP' } as Record<string, string> },
  },
  dialog: {
    title: 'WhatsApp inquiry',
    explain: 'This is a preview. No WhatsApp number is connected yet, so no message will be sent. You can copy the inquiry text with its reference.',
    label: 'Inquiry text',
    copy: 'Copy inquiry',
    copied: 'Copied.',
    failed: 'Copy failed — select the text manually.',
    close: 'Close',
    general: 'Hello, I would like to ask about the Jwleria selection.',
    product: (name: string, ref: string, brand?: string) => `Hello, I would like the price and availability for: ${withBrand(name, brand)} — reference ${ref}`,
    brand: (name: string) => `Hello, I would like to ask about ${name}.`,
  },
  footer: {
    rights: 'Brand names belong to their respective owners. Jwleria is independent and is not affiliated with or endorsed by these brands.',
    preview: 'Unpublished preview. Current images are generated illustrations.',
    instagram: 'Instagram',
    tiktok: 'TikTok',
    email: 'Email',
  },
  about: {
    title: 'About',
    lead: 'A space to explore selections of watches, jewellery, handbags and fashion, and ask about their details on WhatsApp.',
    stepsTitle: 'How to inquire',
    steps: ['Choose a piece from the catalogue, or send us its image and reference.', 'We check availability and the details of your request.', 'We confirm everything with you before any commitment.'],
    whyTitle: 'Why we do not show prices',
    why: 'Availability and the final cost differ for every request, so we confirm them in conversation rather than display figures that may not be accurate.',
    sellerTitle: 'Seller details and policies',
    seller: 'Seller details and required policies will appear here once finalised.',
    contactTitle: 'Contact',
    contact: 'The WhatsApp channel is still being set up in this preview.',
  },
  notFound: { title: 'Page not found', home: 'Back to home' },
};

export type SiteCopy = typeof ar;
export const ui: Record<Locale, SiteCopy> = { ar, en, fr, es };
export const t = (l: Locale) => ui[l];

/** The label of an option or spec kind (one source for both): the reviewed translation when known, otherwise the catalog's own label. */
export const optionLabel = (l: Locale, kind: string, fallback: Partial<Record<Locale, string>>) => ui[l].variants.kinds[kind] ?? fallback[l] ?? fallback[catalogLocale(l)] ?? kind;
/** A listing total names what it counts: model cards from the model projection, otherwise catalog rows. */
export const resultCount = (l: Locale, page: { total: number; unit?: 'models' | 'products' }) =>
  page.unit === 'models' ? ui[l].catalog.models(page.total) : ui[l].catalog.results(page.total);
/** A page's canonical URL and its language alternates all name its canonical twin (a model's primary variant). */
export function pageLinks(l: Locale, canonicalPath: string, site?: URL) {
  const absolute = (path: string) => (site ? new URL(path, site).href : path);
  return {
    canonical: absolute(href(l, canonicalPath)),
    alternates: [...locales.map(locale => [locale, absolute(href(locale, canonicalPath))] as const), ['x-default', absolute(href('ar', canonicalPath))] as const],
  };
}
