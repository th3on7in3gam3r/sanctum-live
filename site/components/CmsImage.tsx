import Image from 'next/image';

export function CmsImage({
  src,
  alt,
  priority = false,
  className,
  sizes,
  natural = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
  sizes: string;
  /** Show the whole picture at its own shape instead of cropping to 16:9. */
  natural?: boolean;
}) {
  if (!src.startsWith('https://')) {
    return (
      // CMS may store a same-origin path. The optimizer only fetches https hosts.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={className} loading={priority ? 'eager' : 'lazy'} />
    );
  }

  if (natural) {
    return (
      <Image src={src} alt={alt} width={1600} height={1000} priority={priority} sizes={sizes} className={className} style={{ width: '100%', height: 'auto' }} />
    );
  }

  return (
    <span className="relative block aspect-[16/9] overflow-hidden">
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={className || 'object-cover'}
      />
    </span>
  );
}
