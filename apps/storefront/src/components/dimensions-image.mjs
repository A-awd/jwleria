import { productFacts, productHighlights } from './product-facts.mjs';
import outlines from './dimensions-outlines.json' with { type: 'json' };

const bag = 'M36 69h144l13 96H23z M77 69V49a31 31 0 0 1 62 0v20';
const jewelry = 'M165 53c-29-27-89-27-118 0-33 31-23 80 15 101 32 18 76 13 103-12 24-23 25-65 0-89z';
const silhouettes = {
  handbags: bag, 'leather-goods': 'M28 62h159v99H28z M128 100h59v31h-59z',
  luggage: 'M53 52h108v111H53z M80 52V28h54v24 M74 67v80 M141 67v80 M65 163v12 M148 163v12',
  watches: 'M83 52V21h48v31 M83 135v35h48v-35 M148 94h12 M107 51a43 43 0 1 0 0 86 43 43 0 0 0 0-86z M107 68v25l19 12',
  bracelets: jewelry, jewelry, accessories: jewelry,
  clothing: 'M76 39l31 13 31-13 48 32-26 34-20-14v72H74V91l-20 14-26-34z',
  shoes: 'M31 117l40-8 24-43 38 8 23 42 31 10v30H29z M29 143h157',
  pens: 'M76 136l58-99 16 10-58 99-20 17z M125 53l16 10 M145 61l10 6-22 37',
};

const kinds = new Set(['width','height','length','depth','case_width','case_length','case_diameter','case_thickness',
  'diameter','bracelet_width','bracelet_size','chain_length','boot_shaft_height','sole_height','shoe_size','ring_size','size']);
const vertical = new Set(['height','case_length','boot_shaft_height','sole_height']);
const side = new Set(['depth','case_thickness']);
const escape = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));

export function dimensionsImage(locale, product, image, multiView) {
  const facts = productFacts(locale, {...product, summary: {ar:'',en:''}});
  const measurements = facts.groups.flatMap(({facts}) => facts);
  const axes = productHighlights(locale, product, facts).filter(({kind}) => ['height','width','length','depth'].includes(kind));
  const values = new Map([...axes, ...measurements].filter(({kind, label, value, lang}) =>
    kinds.has(kind) && label && /\d/.test(value) && (locale === 'en' || (lang !== 'en' && !/[A-Za-z]/.test(label + value)))).map(item => [item.kind, item]));
  const ar = locale === 'ar';
  const source = product.imageVariants?.[0]?.src.split('/').at(-1);
  const outline = source ? outlines[source] : undefined;
  const rows = [...values.values()];
  const title = ar ? 'صورة الأبعاد' : 'Dimensions illustration';
  const note = rows.length ? (ar ? 'رسم توضيحي، بلا مقياس رسم' : 'Illustration, not to scale')
    : (ar ? 'لا تتوفر قياسات موثّقة لهذه النسخة' : 'No verified measurements for this variant');
  if (multiView) {
    const measure = (kind,x,y) => {
      const row=values.get(kind);
      return row ? `<text x="${x}" y="${y}" direction="${ar?'rtl':'ltr'}">${escape(row.label)}: ${escape(row.value)}</text>` : '';
    };
    const arrow = (kind,path) => values.has(kind) ? `<path d="${path}" marker-start="url(#m)" marker-end="url(#m)"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1636" height="940" viewBox="0 0 1636 940" role="img">
    <title>${title}</title><rect width="1636" height="940" fill="#faf7f3"/>
    <image x="90" y="0" width="1536" height="1024" href="data:image/jpeg;base64,${image}"/>
    <defs><marker id="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0l9 5-9 5" fill="none" stroke="#79523b"/></marker></defs>
    <g fill="none" stroke="#79523b" stroke-width="5">${arrow('width','M125 744H700')}${arrow('height','M90 394V677')}${arrow('depth','M783 744H966')}</g>
    <g fill="#30251e" font-family="Arial,sans-serif" font-size="44" text-anchor="middle">
    ${measure('width',403,806)}${measure('depth',875,806)}
    <g transform="rotate(-90 54 534)">${measure('height',54,534)}</g>
    <text x="405" y="100">${ar?'أمامي':'Front'}</text><text x="875" y="100">${ar?'جانبي':'Side'}</text><text x="1290" y="100">${ar?'علوي':'Top'}</text>
    <text x="818" y="905" font-size="34">${ar?'رسم تخيلي للزوايا، بلا مقياس رسم':'Concept illustration of the views, not to scale'}</text></g></svg>`;
  }
  const bounds = outline ? [...outline.matchAll(/(\d+) (\d+)/g)].map(([,x,y])=>[Number(x),Number(y)]) : [];
  const x = bounds.map(([x])=>134+(x-25)*1.67);
  const y = bounds.map(([,y])=>32+(y-12)*1.67);
  const left = x.length ? Math.min(...x) : 172;
  const right = x.length ? Math.max(...x) : 374;
  const top = y.length ? Math.min(...y) : 78;
  const bottom = y.length ? Math.max(...y) : 271;
  const midX = (left+right)/2;
  const midY = (top+bottom)/2;
  const line = (ax,ay,bx,by) => `<path class="measure" d="M${ax} ${ay}L${bx} ${by}" marker-start="url(#arrow)" marker-end="url(#arrow)"/>`;
  const text = ({label,value}, px, py) => `<text x="${px}" y="${py}" text-anchor="middle" direction="${ar?'rtl':'ltr'}" unicode-bidi="plaintext" paint-order="stroke" stroke="#f7f5f1" stroke-width="5" stroke-linejoin="round">${escape(label)}: ${escape(value)}</text>`;
  const front = ['width','length','case_width','case_diameter','diameter','bracelet_width'];
  let footer = 0, verticalCount = 0, horizontalCount = 0, sideCount=0;
  const labels = rows.map(row=>{
    if(vertical.has(row.kind)){
      const px = left-19-verticalCount++*23;
      const start = row.kind==='case_length' ? midY-(bottom-top)*.21 : top;
      const end = row.kind==='case_length' ? midY+(bottom-top)*.21 : bottom;
      return line(px,start,px,end)+`<g transform="rotate(-90 ${px-9} ${(start+end)/2})">${text(row,px-9,(start+end)/2)}</g>`;
    }
    if(side.has(row.kind)){
      const py = midY+sideCount++*38;
      return line(right+7,py+12,right+36,py-12)+text(row,Math.min(463,right+75),py+34);
    }
    if(front.includes(row.kind)){
      if(['case_width','case_diameter'].includes(row.kind)){
        const py=midY+horizontalCount++*28;
        return line(left,py,right,py)+text(row,midX,py-10);
      }
      const py=bottom+20+horizontalCount++*35;
      return line(left,py,right,py)+text(row,midX,py+22);
    }
    return text(row,274,389+footer++*26);
  }).join('');
  const height=Math.max(400+footer*26,bottom+70+horizontalCount*35);
  const art = image ? `<image href="data:image/webp;base64,${image}" x="134" y="32" width="281" height="281" filter="url(#ink)"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="548" height="${height}" viewBox="0 0 548 ${height}" role="img">
    <title>${title}</title>
    <rect width="548" height="${height}" rx="8" fill="#f7f5f1"/>
    <defs>
      <marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0l5 3-5 3" fill="none" stroke="#73513d"/></marker>
      <filter id="ink" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values=".58"/>
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues=".10 .19 .30 .43 .56 .68 .81 .97"/>
          <feFuncG type="discrete" tableValues=".08 .17 .27 .39 .52 .65 .78 .96"/>
          <feFuncB type="discrete" tableValues=".07 .15 .24 .35 .47 .60 .73 .945"/>
        </feComponentTransfer>
      </filter>
    </defs>
    <style>.measure{fill:none;stroke:#73513d;stroke-width:1.6}</style>
    ${art}
    <path transform="translate(134 32) scale(1.67) translate(-25 -12)" d="${outline ?? silhouettes[product.categorySlug] ?? bag}" fill="${image ? 'none' : '#e8dfd3'}" fill-rule="evenodd" stroke="#473a2f" stroke-opacity="${image ? '.55' : '1'}" stroke-width="${image ? '.65' : '1.4'}" stroke-linejoin="round"/>
    <g fill="#241e19" font-family="Arial, sans-serif" font-size="17">${labels}
    <text x="274" y="${height-13}" text-anchor="middle" font-size="13">${note}</text></g></svg>`;
}
