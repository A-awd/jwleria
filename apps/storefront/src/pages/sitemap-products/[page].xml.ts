import type { APIRoute } from 'astro';
import { CATALOG_PAGE_SIZE } from '../../server/listing-page-size.mjs';
import { getProducts } from '../../server/catalog';
import { locales } from '../../i18n/locales.mjs';
import { seoSiteOrigin, sitemapUrlEntry, sitemapUrlSet, xmlResponse } from '../../server/seo';

export const GET: APIRoute = async ({ params }) => {
  const origin = seoSiteOrigin();
  const page = Number(params.page);
  if (!origin || !Number.isSafeInteger(page) || page < 1 || page > 10000) return new Response(null, { status: 404 });
  const result = await getProducts({ page, pageSize: CATALOG_PAGE_SIZE });
  // The sitemap index and product count can be read from different catalog snapshots. If a listed shard
  // becomes out of range between those reads, return an empty valid sitemap instead of making the index fail.
  if (page !== result.page) return xmlResponse(sitemapUrlSet([]));
  const entries = result.items.flatMap(product => locales.map(locale =>
    sitemapUrlEntry(`/products/${product.slug}/`, locale, origin),
  ));
  return xmlResponse(sitemapUrlSet(entries));
};
