import type { APIRoute } from 'astro';
import { locales } from '../i18n/locales.mjs';
import { seoSiteOrigin } from '../server/seo';
export const GET: APIRoute = () => {
  const origin = seoSiteOrigin();
  const previewRules = locales.map(locale => `Disallow: /${locale}/font-preview/\n`).join('');
  return new Response(origin ? `User-agent: *\nAllow: /\n${previewRules}Disallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n', {headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
};
