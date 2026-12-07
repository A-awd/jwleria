import { env } from 'node:process';
import { catalogMode } from './catalog';
import { locales } from '../i18n/locales.mjs';

export function seoSiteOrigin(): string | undefined {
  const origin = env.PUBLIC_SITE_ORIGIN || import.meta.env.PUBLIC_SITE_ORIGIN;
  const live = (env.PUBLIC_RELEASE || import.meta.env.PUBLIC_RELEASE) === 'live';
  if (!live || catalogMode() !== 'live' || !origin) return undefined;
  const site = new URL(origin);
  if (site.protocol !== 'https:' || site.username || site.password || site.pathname !== '/' || site.search || site.hash) {
    throw new Error('Invalid site origin');
  }
  return site.origin;
}

export function xmlResponse(body: string): Response {
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export const xmlEscape = (value: string) => value.replace(/[<>&'\"]/g, char => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '\"': '&quot;',
}[char] ?? char));

export function sitemapUrlEntry(path: string, locale: string, origin: string): string {
  const localized = (language: string) => `${origin}/${language}${path}`;
  const alternates = locales.map(language => `    <xhtml:link rel="alternate" hreflang="${language}" href="${xmlEscape(localized(language))}" />`).join('\n');
  const defaultAlternate = `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(localized('ar'))}" />`;
  return `  <url>\n    <loc>${xmlEscape(localized(locale))}</loc>\n${alternates}\n${defaultAlternate}\n  </url>`;
}

export function sitemapUrlSet(entries: string[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>`;
}
