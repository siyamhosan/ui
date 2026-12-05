"use client";

import type { EvidenceItem } from "@/registry/bases/radix/components/evidence-viewer-logic";

import {
  ImageLightbox,
  useImageLightbox,
} from "@/registry/bases/radix/components/image-lightbox";

function svg(color: string, label: string) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="${color}"/><text x="400" y="270" font-size="56" text-anchor="middle" fill="white" font-family="sans-serif">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;
}

const ITEMS: EvidenceItem[] = [
  {
    id: "front",
    kind: "image",
    name: "front.svg",
    src: svg("#0284c7", "Front"),
    caption: "Shelf A, photographed on arrival",
    uploadedBy: "Sam Lee",
    meta: { width: 800, height: 500 },
  },
  {
    id: "back",
    kind: "image",
    name: "back.svg",
    src: svg("#16a34a", "Back"),
  },
  {
    id: "side",
    kind: "image",
    name: "side.svg",
    src: svg("#d97706", "Side"),
  },
];

export default function ImageLightboxDemo() {
  const lightbox = useImageLightbox();

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {ITEMS.map((item, i) => (
        <button
          key={item.id}
          type="button"
          aria-label={`Open ${item.name}`}
          onClick={(e) => lightbox.show(ITEMS, i, e.currentTarget)}
          className="overflow-hidden rounded-lg border border-edge shadow-[var(--depth-sm)] outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {/* Data URLs cannot go through next/image. */}
          <img src={item.src} alt="" className="block h-24 w-36 object-cover" />
        </button>
      ))}
      <ImageLightbox {...lightbox.props} />
    </div>
  );
}
