"use client";

import { FileTextIcon, LinkIcon } from "lucide-react";
import { useRef, useState } from "react";

import type { EvidenceItem } from "@/registry/bases/radix/components/evidence-viewer-logic";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { EvidenceImage } from "@/registry/bases/radix/components/evidence-stage";
import { ImageLightbox } from "@/registry/bases/radix/components/image-lightbox";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { EvidenceItem } from "@/registry/bases/radix/components/evidence-viewer-logic";

function Thumb({
  item,
  onOpen,
}: {
  item: EvidenceItem;
  onOpen(from: HTMLElement): void;
}) {
  const Icon = item.kind === "pdf" ? FileTextIcon : LinkIcon;
  return (
    <button
      type="button"
      data-slot="evidence-thumb"
      onClick={(e) => onOpen(e.currentTarget)}
      className="group grid min-w-0 cursor-pointer gap-1.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="aspect-[4/3] overflow-hidden rounded-lg border border-edge bg-muted/30 transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] group-hover:border-foreground/30">
        {item.kind === "image" ? (
          <EvidenceImage
            item={item}
            decorative
            className="size-full object-cover"
          />
        ) : (
          <span className="grid size-full place-items-center text-muted-foreground">
            <Icon aria-hidden className="size-8" />
          </span>
        )}
      </span>
      <span className="min-w-0 truncate text-xs font-medium">{item.name}</span>
    </button>
  );
}

export function EvidenceViewer({
  items,
  loading,
  error,
  onRetry,
  className,
}: {
  items: readonly EvidenceItem[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const found = items.findIndex((i) => i.id === openId);
  const index = found >= 0 ? found : 0;
  const opener = useRef<HTMLElement | null>(null);
  return (
    <div data-slot="evidence-viewer" className={cn("min-w-0", className)}>
      <ViewState
        label="evidence files"
        count={items.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton="cards"
        skeletonRows={3}
        empty={
          <EmptyState
            icon={FileTextIcon}
            title="No evidence attached"
            description="Screenshots and documents submitted for this item appear here."
          />
        }
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="min-w-0">
              <Thumb
                item={item}
                onOpen={(from) => {
                  opener.current = from;
                  setOpenId(item.id);
                }}
              />
            </li>
          ))}
        </ul>
      </ViewState>
      <ImageLightbox
        items={items}
        index={index}
        open={found >= 0}
        onIndexChange={(next) => setOpenId(items[next]?.id ?? null)}
        onOpenChange={(o) => !o && setOpenId(null)}
        returnFocus={opener}
      />
    </div>
  );
}
