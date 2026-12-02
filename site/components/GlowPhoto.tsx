import Image from 'next/image';

export function GlowPhoto({
  src,
  alt,
  className,
  priority = false,
  sizes,
  fit = 'cover',
}: {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes: string;
  /** contain: show the whole picture (posters, flyers) over a soft blurred copy of itself. */
  fit?: 'cover' | 'contain';
}) {
  return (
    <div className={`glow-tile relative overflow-hidden ${className || ''}`}>
      {src && fit === 'contain' ? (
        <>
          <Image src={src} alt="" aria-hidden fill sizes={sizes} className="scale-110 object-cover opacity-60 blur-2xl" />
          <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-contain" />
        </>
      ) : src ? (
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      ) : null}
    </div>
  );
}
