import Image from "next/image";
import type { Photo as PhotoT } from "@/config/photos";

/**
 * A credited stock photo. The mist background shows if the image can't load,
 * so layouts never collapse.
 */
export function Photo({
  photo,
  className = "",
  sizes = "100vw",
  priority = false,
  credit = true,
  width = 1600,
}: {
  photo: PhotoT;
  className?: string;
  sizes?: string;
  priority?: boolean;
  credit?: boolean;
  width?: number;
}) {
  return (
    <figure className={`relative overflow-hidden bg-mist ${className}`}>
      <Image
        src={`${photo.src}&w=${width}`}
        alt={photo.alt}
        fill
        unoptimized
        priority={priority}
        sizes={sizes}
        className="object-cover"
      />
      {credit ? (
        <figcaption className="absolute bottom-0 right-0 bg-estuary/75 px-2 py-0.5 text-[0.7rem] text-white">
          Photo: <a href={photo.page} className="underline">{photo.by}</a> on Unsplash
        </figcaption>
      ) : null}
    </figure>
  );
}
