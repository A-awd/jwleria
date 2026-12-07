# Public catalogue quality audit

Evidence label: **observed live** (read-only, public listing API at https://jwleria.com, 2026-12-07T21:38Z snapshot).
Counts are public facts. No image URL, storage path or provider identifier is recorded here.

## Totals

- Model cards: 2226; variants behind them: 4286.
- Cards with at least one photograph: 1062 (47.7%); facts-only: 1164.
- Photographs per card: 0 → 1164, 1 → 969, 2 → 90, 3 → 2, 7 → 1.

## Coverage by brand

| Brand | Model cards | Variants | Photographed | Facts-only | Multi-photo |
|---|---:|---:|---:|---:|---:|
| prada | 756 | 851 | 0 (0.0%) | 756 | 0 |
| cartier | 418 | 463 | 418 (100.0%) | 0 | 0 |
| van-cleef-and-arpels | 396 | 498 | 0 (0.0%) | 396 | 0 |
| loewe | 233 | 432 | 232 (99.6%) | 1 | 4 |
| rolex | 121 | 1465 | 121 (100.0%) | 0 | 0 |
| longchamp | 115 | 390 | 115 (100.0%) | 0 | 4 |
| montblanc | 63 | 63 | 63 (100.0%) | 0 | 63 |
| audemars-piguet | 44 | 44 | 43 (97.7%) | 1 | 0 |
| jaeger-lecoultre | 41 | 41 | 41 (100.0%) | 0 | 0 |
| loro-piana | 22 | 22 | 22 (100.0%) | 0 | 22 |
| bottega-veneta | 8 | 8 | 7 (87.5%) | 1 | 0 |
| piaget | 3 | 3 | 0 (0.0%) | 3 | 0 |
| panerai | 3 | 3 | 0 (0.0%) | 3 | 0 |
| iwc-schaffhausen | 3 | 3 | 0 (0.0%) | 3 | 0 |

## Text checks

- Empty name/summary/collection text in any of ar/en/fr/es: 0.
- Arabic names without Arabic letters: 0.
- Name or summary fields with Eastern Arabic digits: 0.
- Duplicate slugs: 0; duplicate brand+reference: 0.
- Names where French equals English: 84; Spanish equals English: 84 (mostly proper model names; review, not automatically defects).

## Collection labels (shown as filter chips on brand pages)

- Distinct brand collections: 177.
- Arabic label has no Arabic letters: 158 collections covering 2082 cards (93.5%).
- English label is a raw lower-case source key: 68 collections covering 985 cards.

Largest affected collections:

| Brand | Collection key | Kind | Cards | ar | en | fr |
|---|---|---|---:|---|---|---|
| van-cleef-and-arpels | alhambra | collection | 177 | alhambra | alhambra | Alhambra |
| prada | prada-galleria | collection | 102 | Prada Galleria | Prada Galleria | Prada Galleria |
| van-cleef-and-arpels | perlee | collection | 101 | perlee | perlee | Perlée |
| prada | small-wallets | source-group | 90 | Small wallets | Small wallets | Petits portefeuilles |
| van-cleef-and-arpels | other-collections | collection | 82 | other collections | other collections | Autres collections |
| cartier | panthere-de-cartier | collection | 68 | panthere de cartier | panthere de cartier | Panthère de Cartier |
| prada | card-holders | source-group | 67 | Card holders | Card holders | Porte-cartes |
| loewe | puzzle | collection | 61 | Puzzle | Puzzle | Puzzle |
| cartier | tank | collection | 61 | tank | tank | Tank |
| cartier | santos-de-cartier | collection | 56 | santos de cartier | santos de cartier | Santos de Cartier |
| cartier | love | collection | 52 | love | love | LOVE |
| prada | belts | source-group | 49 | Belts | Belts | Ceintures |
| prada | shoulder-bags | source-group | 42 | Shoulder bags | Shoulder bags | Sacs portés épaule |
| prada | messenger-bags | source-group | 42 | Messenger bags | Messenger bags | Sacoches |
| prada | prada-re-edition | collection | 40 | Prada Re-Edition | Prada Re-Edition | Prada Re-Edition |
| prada | bag-charms-and-keychains | source-group | 39 | Bag charms and keychains | Bag charms and keychains | Bijoux de sac et porte-clés |
| loewe | flamenco | collection | 39 | Flamenco | Flamenco | Flamenco |
| prada | totes | source-group | 34 | Totes | Totes | Cabas |
| cartier | panthere-jewellery-watches | collection | 33 | panthere jewellery watches | panthere jewellery watches | Montres joaillières Panthère |
| prada | large-wallets | source-group | 27 | Large wallets | Large wallets | Grands portefeuilles |
| prada | mini-bags | source-group | 27 | Mini bags | Mini bags | Sacs mini |
| longchamp | le-foulonne | collection | 27 | Le Foulonné | Le Foulonné | Le Foulonné |
| prada | top-handles | source-group | 25 | Top handles | Top handles | Poignées supérieures |
| loewe | amazona | collection | 25 | Amazona | Amazona | Amazona |
| prada | pouches | source-group | 23 | Pouches | Pouches | Pochettes |

## Findings and proposed changes

Each finding: observation, impact, proposed change, acceptance check. All are **proposed**; nothing was written to any provider.

1. **Repository is behind production (blocking source of truth).**
   - Observation: production serves French and Spanish pages, `sitemap.xml` with product sitemaps, `noimageindex` robots, a five-digit Jwleria code on product pages and Montblanc, Cartier, Van Cleef & Arpels, Prada and Loro Piana cards. On `claude/stage0-g1-g6-20261102` (tip `5af3428`, 2026-11-19), `apps/storefront/src/i18n/ui.ts` lists only `ar` and `en`, no sitemap route exists, and no Jwleria-code field appears anywhere.
   - Impact: no agent can safely change the storefront from GitHub; a build from this ref would remove two languages and the codes from the live site.
   - Proposed change: the operator who holds the deployed source saves it (with the unpushed December social caption work) to the authorized branch, and STATE/HANDOFF gain the Nov 20 – Dec 8 checkpoint.
   - Acceptance: `git grep -n "'fr'" apps/storefront/src/i18n/ui.ts` matches; a sitemap route exists under `apps/storefront/src/pages/`; a build from the ref emits the same `/_astro/*.css` names the live HTML references.
2. **Collection filter chips show raw source keys.**
   - Observation: on `/ar/brands/van-cleef-and-arpels/` and the English page, chips read `alhambra`, `perlee`, `other collections`, `poetic complications`; Cartier shows `panthere de cartier`. French and Spanish labels for the same keys are already properly written (`Perlée`, `Autres collections`).
   - Impact: the most visible navigation on the two primary languages looks unedited and loses accents in proper names.
   - Proposed change: fill reviewed `ar` and `en` collection labels from the companion CSV. Proper collection names (Alhambra, Perlée, Tank, Prada Galleria) keep their Latin form in Arabic where that is the house rule, but with correct case and accents; generic groups (`other collections`, `Small wallets`, `Card holders`, `Belts`) get real Arabic.
   - Acceptance: re-running this audit reports 0 raw lower-case English labels and 0 generic Arabic labels without Arabic letters; the two brand pages above show the corrected chips in both languages.
3. **Photo coverage is concentrated.**
   - Observation: Prada (756 cards) and Van Cleef & Arpels (396) have no photographs; Piaget, Panerai and IWC have 3 each with none.
   - Impact: 52% of cards are facts-only, nearly all in two brands.
   - Proposed change: continue breadth-first under decision 0027 with Van Cleef & Arpels first only if its source profile is recorded as permitted; Prada stays held under the 2026-11-01 owner access rule until the owner resolves that scope.
   - Acceptance: the per-brand table above shows a rising photographed count for the next brand with no source refusal retried.
