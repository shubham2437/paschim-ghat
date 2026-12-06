import Image from 'next/image';

/**
 * Brand logo. Defaults to the wide wordmark SVG.
 * Header and footer pass their own image, size and box style.
 */
export function BrandLogo({
  alt,
  src = '/pachimghat_wordmark_tagline.svg',
  width = 1679,
  height = 937,
  sizes = '(max-width: 420px) 240px, 340px',
  boxStyle,
}: {
  alt: string;
  src?: string;
  width?: number;
  height?: number;
  sizes?: string;
  boxStyle?: React.CSSProperties;
}) {
  return (
    <span
      className="logo-mk"
      style={{
        background: 'none',
        boxShadow: 'none',
        overflow: 'hidden',
        borderRadius: 0,
        ...boxStyle,
      }}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        quality={100}
        priority
        style={{ objectFit: 'contain', width: '100%', height: '100%', borderRadius: 0 }}
      />
    </span>
  );
}
