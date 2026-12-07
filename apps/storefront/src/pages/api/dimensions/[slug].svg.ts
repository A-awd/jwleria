import type { APIRoute } from 'astro';
import { getProductModel } from '../../../server/catalog';
import { productMedia } from '../../../components/product-media.mjs';
import { dimensionsImage } from '../../../components/dimensions-image.mjs';

export const GET: APIRoute = async ({ params, url }) => {
  const model = await getProductModel(params.slug ?? '');
  if (!model) return new Response(null, { status: 404 });
  const locale = url.searchParams.get('lang') === 'en' ? 'en' : 'ar';
  const variant = model.selected;
  const multiView = variant.slug === 'loewe-a120hplx04-9003';
  let image: string | undefined;
  if (variant.images.length && variant.imageVariants?.[0]) {
    const media = productMedia(variant, 0, 'primary');
    const thumb = media.srcset?.split(', ')[0]?.split(' ')[0] ?? media.src;
    const asset = new URL(multiView ? '/images/dimensions/cala-multiview.jpg' : thumb, 'https://jwleria.com');
    try {
      const response = await fetch(asset, { signal: AbortSignal.timeout(3500) });
      if (response.ok && response.headers.get('content-type')?.startsWith(multiView ? 'image/jpeg' : 'image/webp')) {
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.length <= (multiView ? 500_000 : 200_000)) {
          let binary = '';
          for (let start = 0; start < bytes.length; start += 8192) {
            binary += String.fromCharCode(...bytes.subarray(start, start + 8192));
          }
          image = btoa(binary);
        }
      }
    } catch {
      // The exact outline remains available during a transient image outage.
    }
  }
  return new Response(dimensionsImage(locale, variant, image, multiView && Boolean(image)), { headers: {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300',
  } });
};
