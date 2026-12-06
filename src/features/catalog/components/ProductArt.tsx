import type { ArtKind } from '@/types/product';

interface ProductArtProps {
  kind: ArtKind;
  seed: number;
  w?: number;
  h?: number;
  className?: string;
  /** Photo URL for the product (from the Sheet). When set, it is shown instead of the illustration. */
  image?: string;
  /** Describes the product for search engines / screen readers. Omit for purely decorative art. */
  alt?: string;
  /** Set on the first, above-the-fold image only. */
  priority?: boolean;
  /** Above-the-fold but not the LCP image: load immediately without high fetch priority. */
  eager?: boolean;
}

/**
 * Shows the product's photo when the Sheet has one; otherwise product art is
 * rendered on the server by the /art route and delivered as a cached SVG
 * image — no generator code ships in the client bundle and the <img> is
 * present in the server-rendered HTML.
 */
export function ProductArt({ kind, seed, w = 420, h = 320, className, image, alt = '', priority = false, eager = false }: ProductArtProps) {
  const src = image || `/art?kind=${kind}&seed=${seed}&w=${w}&h=${h}`;
  return (
    <div className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG/photos are served as-is; next/image is not used here */}
      <img
        src={src}
        alt={alt}
        width={w}
        height={h}
        decoding="async"
        loading={priority || eager ? 'eager' : 'lazy'}
        {...(priority ? { fetchPriority: 'high' as const } : {})}
        style={image ? { display: 'block', width: '100%', height: '100%', objectFit: 'cover' } : { width: '100%', height: 'auto' }}
      />
    </div>
  );
}
