import type { APIRoute } from 'astro';
import { getProducts } from '../server/catalog';
import { CATALOG_PAGE_SIZE } from '../server/listing-page-size.mjs';
import { seoSiteOrigin, xmlEscape } from '../server/seo';

export const GET: APIRoute = async () => {
  const origin = seoSiteOrigin();
  if (!origin) return new Response(null, { status: 404 });
  const products = await getProducts({ page: 1, pageSize: CATALOG_PAGE_SIZE });
  const sitemapUrls = [
    `${origin}/sitemap-static.xml`,
    ...Array.from({ length: products.pages }, (_, index) => `${origin}/sitemap-products/${index + 1}.xml`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(url => `  <sitemap><loc>${xmlEscape(url)}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate', 'X-Content-Type-Options': 'nosniff' } });
};
