"use client";
import { useEffect, useRef, useState } from "react";
import photos from "@/data/photos.json";
import local from "@/data/local-photos.json";

export type PhotoId = keyof typeof photos;
const WIDTHS = [640, 1200, 2000];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const url = (id: PhotoId, w: number) =>
  (local as string[]).includes(id) ? `${BASE}/photos/${id}-${w}.jpg` : `${photos[id].src}?auto=format&fit=max&q=72&w=${w}`;

/** Responsive, lazy photograph. Falls back to a warm tonal field (with a caption) if it cannot load. */
export default function Photo({ id, sizes = "100vw", className = "", imgClassName = "" }: {
  id: PhotoId; sizes?: string; className?: string; imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0 && img.currentSrc) setFailed(true);
  }, []);
  return (
    <div className={`photo ${className}`}>
      {failed ? (
        <span className="photo-fallback" role="img" aria-label={photos[id].alt}>{photos[id].alt}</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} className={imgClassName} src={url(id, 1200)} srcSet={WIDTHS.map((w) => `${url(id, w)} ${w}w`).join(", ")}
          sizes={sizes} alt={photos[id].alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      )}
    </div>
  );
}