"use client";

import { useState } from "react";

import {
  type Asset,
  AssetGrid,
  type AssetLayout,
} from "@/registry/bases/radix/components/asset-grid";
import { Badge } from "@/registry/bases/radix/ui/badge";

const BANNER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="4" height="3" fill="url(#g)"/></svg>',
)}`;

const assets: Asset[] = [
  {
    id: "1",
    title: "Spring Cup banner",
    kind: "image",
    url: BANNER,
    sizeBytes: 482_000,
    meta: "Uploaded by Mira, 3 Nov",
  },
  {
    id: "2",
    title: "Display font",
    kind: "font",
    sizeBytes: 96_000,
    meta: "Uploaded by Jordan, 1 Nov",
    badge: <Badge variant="info">In use</Badge>,
  },
  {
    id: "3",
    title: "Opening trailer",
    kind: "video",
    sizeBytes: 18_400_000,
    meta: "Uploaded by Mira, 28 Oct",
  },
  {
    id: "4",
    title: "Rulebook.pdf",
    kind: "file",
    sizeBytes: 1_250_000,
    disabledReason: "Still processing",
  },
];

export default function AssetGridDemo() {
  const [layout, setLayout] = useState<AssetLayout>("grid");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  return (
    <div className="w-full">
      <AssetGrid
        items={assets}
        layout={layout}
        onLayoutChange={setLayout}
        selectedIds={selected}
        onSelectionChange={setSelected}
        onOpen={() => {}}
        actions={() => [
          [
            {
              id: "rename",
              label: "Rename",
              onSelect: () => {},
            },
          ],
          [
            {
              id: "delete",
              label: "Delete",
              destructive: true,
              onSelect: () => {},
            },
          ],
        ]}
      />
    </div>
  );
}
