import type { APIRoute } from 'astro';
import { getBrands, getCategories } from '../server/catalog';
import { locales } from '../i18n/locales.mjs';
import { seoSiteOrigin, sitemapUrlEntry, sitemapUrlSet, xmlResponse } from '../server/seo';

export const GET: APIRoute = async () => {
  const origin = seoSiteOrigin();
  if (!origin) return new Response(null, { status: 404 });
  const [brands, categories] = await Promise.all([getBrands(), Promise.resolve(getCategories())]);
  const paths = [
    '/', '/brands/', '/categories/', '/catalog/', '/about/',
    ...brands.map(brand => `/brands/${brand.slug}/`),
    ...categories.map(category => `/categories/${category.slug}/`),
  ];
  const entries = paths.flatMap(path => locales.map(locale => sitemapUrlEntry(path, locale, origin)));
  return xmlResponse(sitemapUrlSet(entries));
};
