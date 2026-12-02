import { GlowPhoto } from '@/components/GlowPhoto';

export function PhotoTile({
  src,
  alt = '',
  className = '',
  sizes,
  fit,
}: {
  src?: string | null;
  alt?: string;
  className?: string;
  sizes: string;
  fit?: 'cover' | 'contain';
}) {
  return <GlowPhoto src={src} alt={alt} sizes={sizes} className={className} fit={fit} />;
}
