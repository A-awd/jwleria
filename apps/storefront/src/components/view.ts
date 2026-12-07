import { env as runtime } from 'node:process';
import type { Brand, Locale, ProductModel, PublicProduct, BrandTier as Tier } from '../contracts/catalog';
import { localized, href, t } from '../i18n/ui';
import { contactChannel, whatsappHref } from './contact.mjs';
import { productInquiryMessage } from './inquiry-message.mjs';

export const OWN_COLLECTION = 'jwleria-edit';
/** A product page's title: the model name, with the selected reference when the model has several variants. */
export const productTitle = (model: ProductModel, l: Locale) => (model.variants.length > 1 ? `${localized(model.name, l)} — ${model.selected.reference}` : localized(model.name, l));
export const TIERS: Tier[] = ['luxury', 'accessible', 'contemporary'];

/** Art direction for the single shared synthetic still life only; real photography is never cropped or zoomed. */
const SHARED_STILL = /catalog-still-life/;
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function artClass(src: string, group: string, variant = '') {
  if (!SHARED_STILL.test(src)) return 'art';
  return `art art--${(hash(group) + (hash(variant) % 3) * 3) % 9}`;
}

/**
 * The single production switch for inquiries. It stays in preview until the owning configuration
 * supplies PUBLIC_INQUIRY_MODE=live and a verified PUBLIC_WHATSAPP_E164; contact.mjs owns the validation.
 */
export function inquiryChannel(): { live: false } | { live: true; e164: string } {
  const env = import.meta.env;
  return contactChannel(runtime.PUBLIC_INQUIRY_MODE || env.PUBLIC_INQUIRY_MODE, runtime.PUBLIC_WHATSAPP_E164 || env.PUBLIC_WHATSAPP_E164);
}

export interface InquiryLink { href: string; attrs: Record<string, string> }

/** Builds the CTA target: a real WhatsApp link only in live mode, otherwise a no-JS fallback plus dialog data. */
export function inquiryLink(l: Locale, message: string, fallback: string, ref = '', subject = ''): InquiryLink {
  const ch = inquiryChannel();
  if (ch.live) {
    return { href: whatsappHref(ch.e164, message), attrs: { target: '_blank', rel: 'noopener' } };
  }
  return { href: href(l, fallback), attrs: { 'data-inquiry': '', 'aria-controls': 'inquiry-dialog', 'aria-haspopup': 'dialog', 'data-inq-message': message, 'data-inq-ref': ref, 'data-inq-subject': subject } };
}

/** The brand is named only when it is the product's own resolved brand; an unknown brand adds no line. */
export function productInquiry(l: Locale, p: PublicProduct, publicOrigin: string, brand?: Pick<Brand, 'slug' | 'name'>) {
  const text = t(l).dialog.product(localized(p.name, l), p.reference, brand?.slug === p.brandSlug ? brand.name : undefined);
  if (!p.isPreview && !inquiryChannel().live) return { message: text, link: undefined };

  const origin = runtime.PUBLIC_SITE_ORIGIN || import.meta.env.PUBLIC_SITE_ORIGIN || publicOrigin;
  const message = p.isPreview ? text : productInquiryMessage(text, origin, l, p.slug);
  const link = inquiryLink(l, message, `/products/${p.slug}/#inquiry`, p.reference, localized(p.name, l));
  return { message, link };
}
