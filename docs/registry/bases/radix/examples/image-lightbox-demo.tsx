"use client";

import {
  ImageLightbox,
  type LightboxImage,
  useImageLightbox,
} from "@/registry/bases/radix/components/image-lightbox";

function svg(color: string, label: string) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="${color}"/><text x="400" y="270" font-size="56" text-anchor="middle" fill="white" font-family="sans-serif">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;
}

const IMAGES: LightboxImage[] = [
  {
    id: "front",
    src: svg("#0284c7", "Front"),
    alt: "Front view",
    title: "front.svg",
    meta: (
      <dl className="grid gap-1">
        <dt className="text-xs text-muted-foreground">Caption</dt>
        <dd>Shelf A, photographed on arrival</dd>
        <dt className="text-xs text-muted-foreground">Size</dt>
        <dd>800 × 500</dd>
      </dl>
    ),
  },
  { id: "back", src: svg("#16a34a", "Back"), alt: "Back view" },
  { id: "side", src: svg("#d97706", "Side"), alt: "Side view" },
];

export default function ImageLightboxDemo() {
  const lightbox = useImageLightbox();

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {IMAGES.map((image, i) => (
        <button
          key={image.id}
          type="button"
          aria-label={`Open ${image.alt}`}
          onClick={(e) => lightbox.show(IMAGES, i, e.currentTarget)}
          className="overflow-hidden rounded-lg border border-edge shadow-[var(--depth-sm)] outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {/* Data URLs cannot go through next/image. */}
          <img
            src={image.src}
            alt=""
            className="block h-24 w-36 object-cover"
          />
        </button>
      ))}
      <ImageLightbox {...lightbox.props} />
    </div>
  );
}
