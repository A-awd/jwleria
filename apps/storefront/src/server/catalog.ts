import { env } from 'node:process';
import type { ProductModel, ProductPage, ProductQuery, PublicProduct } from '../contracts/catalog';
import * as fixtures from './fixtures';
import { queryModels, readProductModel, readProductSlugByCode, listCollections, listPublishedBrands, listCategoryBrands, readBrandModelsPage } from './supabase-catalog.mjs';
import { findDirectoryBrand } from './catalog-directory.mjs';
import { CATALOG_PAGE_SIZE } from './listing-page-size.mjs';
import { hasGrayCardTile } from '../components/product-media.mjs';

export function catalogMode(): 'preview' | 'live' | 'empty' {
  if ((env.CATALOG_MODE || import.meta.env.CATALOG_MODE) === 'preview') return 'preview';
  const url = env.SUPABASE_URL || import.meta.env.SUPABASE_URL;
  const key = env.SUPABASE_PUBLISHABLE_KEY || import.meta.env.SUPABASE_PUBLISHABLE_KEY;
  if (Boolean(url) !== Boolean(key)) throw new Error('Incomplete catalog connection configuration');
  return url && key ? 'live' : 'empty';
}

const config = () => ({
  url: env.SUPABASE_URL || import.meta.env.SUPABASE_URL,
  key: env.SUPABASE_PUBLISHABLE_KEY || import.meta.env.SUPABASE_PUBLISHABLE_KEY,
});

let brandCache: {until:number;value:ReturnType<typeof listPublishedBrands>} | undefined;

// The editorial brand/category directory remains independent of source credentials.
function getDirectoryBrands() {
  return fixtures.getBrands().filter(b => catalogMode() === 'preview' || b.slug !== 'jwleria-edit').map(b => ({
    ...b,
    summary: b.slug === 'jwleria-edit' ? b.summary : {
      ar: b.officialSite ? `${b.name} ضمن دليل العلامات في Jwleria.` : `${b.name} مدرجة في دليل العلامات. الاستفسار عبر واتساب.`,
      en: b.officialSite ? `${b.name} in the Jwleria brand directory.` : `${b.name} in the brand directory. Inquiries via WhatsApp.`,
    },
  }));
}
export async function getBrands() {
  if(catalogMode()!=='live')return getDirectoryBrands();
  if(!brandCache || Date.now()>brandCache.until) {
    brandCache={until:Date.now()+60000,value:listPublishedBrands(config()).catch(error=>{brandCache=undefined;throw error;})};
  }
  return brandCache.value;
}
export const getCategories = fixtures.getCategories;
export const getCategory = fixtures.getCategory;
export async function getCategoryBrands(category: string) {
  const mode = catalogMode();
  if (mode === 'live') return listCategoryBrands(config(), category);
  if (mode === 'empty') return [];
  return getDirectoryBrands().filter((brand) => fixtures.getProducts({ category, brand: brand.slug, pageSize: 1 }).items.some((product) => product.image));
}
export async function getCategoryCovers() {
  const covers = await Promise.all(getCategories().map(async (category) => {
    const { items } = await getProducts({ category: category.slug, pageSize: 2 });
    const product = items.find(hasGrayCardTile) ?? items[0];
    return { category, product: product?.image ? product : undefined };
  }));
  return [
    ...covers.filter(({ product }) => product),
    ...covers.filter(({ category, product }) => category.showWhenEmpty && !product),
  ];
}
export async function getBrand(slug: string) { return findDirectoryBrand(slug, getDirectoryBrands(), getBrands); }

export async function getBrandPage(slug: string, query: ProductQuery = {}) {
  const directory=getDirectoryBrands();
  const known=directory.find(b=>b.slug===slug);
  if(catalogMode()!=='live')return {brand:known,result:await getProducts({...query,brand:slug}),collections:[],directory};
  const page=await readBrandModelsPage(config(),slug,query);
  const brand = page.brand ? { ...page.brand, officialSite: known?.officialSite } : known;
  return {brand,result:page.result,collections:page.collections,directory:page.brands};
}

export async function getProducts(query: ProductQuery = {}): Promise<ProductPage> {
  if (catalogMode() === 'preview') return fixtures.getProducts(query);
  if (catalogMode() === 'live') return queryModels(config(), query);
  return { items: [], total: 0, page: 1, pageSize: 12, pages: 0 };
}
export async function getProductSlugByCode(value: string): Promise<string | undefined> {
  return catalogMode() === 'live' ? readProductSlugByCode(config(), value) : undefined;
}
/** The model of any variant slug, with that variant selected, in one catalog read. */
export async function getProductModel(slug: string): Promise<ProductModel | undefined> {
  if (catalogMode() === 'preview') return fixtures.getProductModel(slug);
  return catalogMode() === 'live' ? readProductModel(config(), slug) : undefined;
}
export async function getProduct(slug: string): Promise<PublicProduct | undefined> {
  return (await getProductModel(slug))?.selected;
}
export async function getCollections(brand: string) {
  return catalogMode() === 'live' ? listCollections(config(), brand) : [];
}
/** Prefer the same category and exclude the selected product and its model's variants. */
export async function getRelatedProducts(product: PublicProduct, limit = 4, modelKey: string | null = null): Promise<PublicProduct[]> {
  const page = await getProducts({ category: product.categorySlug, pageSize: Math.min(limit + 1, CATALOG_PAGE_SIZE) });
  const related = page.items.filter(p => p.id !== product.id && (!modelKey || p.model?.key !== modelKey)).slice(0, limit);
  if (related.length === limit) return related;
  return [...related, ...await getMoreProducts(limit - related.length, [product, ...related], modelKey)];
}
/** Fill a short shelf from the general catalog while keeping the displayed models distinct. */
export async function getMoreProducts(limit: number, shown: PublicProduct[] = [], modelKey: string | null = null): Promise<PublicProduct[]> {
  if (limit <= 0) return [];
  const displayed = new Set(shown.map(p => p.model?.key ?? p.id));
  if (modelKey) displayed.add(modelKey);
  const unseen = (items: PublicProduct[]) => items.filter(p => {
    const key = p.model?.key ?? p.id;
    if (displayed.has(key)) return false;
    displayed.add(key);
    return true;
  });
  const first = await getProducts({ pageSize: CATALOG_PAGE_SIZE });
  const items = unseen(first.items);
  if (items.length >= limit || first.pages < 2) return items.slice(0, limit);
  const second = await getProducts({ page: 2, pageSize: CATALOG_PAGE_SIZE });
  return [...items, ...unseen(second.items)].slice(0, limit);
}
export async function getLatestProducts(limit = 6) {
  return (await getProducts({ pageSize: limit })).items;
}
