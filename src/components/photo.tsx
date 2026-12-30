import { PHOTO_PREVIEW, PHOTO_WIDTHS, photoUrl } from "@/lib/photo";

type Props = { path: string; alt: string; sizes: string; priority?: boolean; className?: string; position?: string };

/** Foto responsiva em WebP. As larguras são geradas no envio (lib/actions/photos.ts). */
export function Photo({ path, alt, sizes, priority, className = "", position }: Props) {
  return (
    <img
      className={`photo ${className}`}
      src={photoUrl(path, 960)}
      srcSet={PHOTO_WIDTHS.map((w) => `${photoUrl(path, w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={{ backgroundImage: `url("${photoUrl(path, PHOTO_PREVIEW)}")`, objectPosition: position, backgroundPosition: position }}
    />
  );
}
