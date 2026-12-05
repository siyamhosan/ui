"use client";

import {
  FileIcon,
  FilmIcon,
  ImageIcon,
  LayoutGridIcon,
  ListIcon,
  Loader2Icon,
  TypeIcon,
} from "lucide-react";
import {
  type ComponentType,
  type MouseEvent,
  type ReactNode,
  useState,
} from "react";

import {
  ActionMenu,
  type MenuAction,
} from "@/registry/bases/radix/components/action-menu";
import {
  assetState,
  selectAllState,
  setAll,
} from "@/registry/bases/radix/components/asset-grid-logic";
import { SelectAllBar } from "@/registry/bases/radix/components/select-all-bar";
import { useRangeSelect } from "@/registry/bases/radix/components/use-range-select";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { ViewToggle } from "@/registry/bases/radix/components/view-toggle";
import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";

export type AssetKind = "image" | "font" | "video" | "file";

export type Asset = {
  id: string;
  title: string;
  kind: AssetKind;
  /** Image / poster URL. Fonts and files use a type tile instead. */
  url?: string;
  sizeBytes?: number;
  /** Secondary line, e.g. "Uploaded by Mira, 3 Nov". */
  meta?: string;
  /** Status chip, e.g. a StatusBadge. */
  badge?: ReactNode;
  /** Why this asset cannot be opened or picked, e.g. wrong size or in use. */
  disabledReason?: string;
  /** CSS font-family for a `font` asset, so the "Aa" tile previews the real face. */
  fontFamily?: string;
};

export type AssetLayout = "grid" | "list";

const KIND: Record<
  AssetKind,
  { label: string; icon: ComponentType<{ className?: string }> }
> = {
  image: { label: "Image", icon: ImageIcon },
  font: { label: "Font", icon: TypeIcon },
  video: { label: "Video", icon: FilmIcon },
  file: { label: "File", icon: FileIcon },
};

const LAYOUTS = [
  { value: "grid", label: "Grid view", icon: LayoutGridIcon },
  { value: "list", label: "List view", icon: ListIcon },
] as const;

function Thumb({ asset, compact }: { asset: Asset; compact: boolean }) {
  const [broken, setBroken] = useState(false);
  const Icon = KIND[asset.kind].icon;
  const showImage = asset.url && !broken && asset.kind !== "font";
  return (
    <span
      data-slot="asset-thumb"
      className={cn(
        "relative grid place-items-center overflow-hidden bg-muted text-muted-foreground",
        compact ? "size-10 shrink-0 rounded-md" : "aspect-[4/3] w-full",
      )}
    >
      {showImage ? (
        <img
          src={asset.url}
          alt=""
          loading="lazy"
          onError={() => setBroken(true)}
          className="size-full object-cover"
        />
      ) : asset.kind === "font" ? (
        <span
          aria-hidden
          style={
            asset.fontFamily ? { fontFamily: asset.fontFamily } : undefined
          }
          className={cn(
            "font-semibold text-foreground",
            compact ? "text-base" : "text-3xl",
          )}
        >
          Aa
        </span>
      ) : (
        <Icon className={compact ? "size-4" : "size-7"} />
      )}
    </span>
  );
}

export function AssetCard({
  asset,
  layout = "grid",
  selected,
  pending,
  onSelect,
  onCheckboxClick,
  onModifierClick,
  onOpen,
  onPick,
  actions,
  className,
}: {
  asset: Asset;
  layout?: AssetLayout;
  /** Omit to hide the checkbox. */
  selected?: boolean;
  /** An action is running on this asset (e.g. delete): dims it and shows a spinner. */
  pending?: boolean;
  onSelect?: (next: boolean) => void;
  /** Click on the checkbox, before `onSelect`, so the grid can read Shift and Ctrl. */
  onCheckboxClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Click on the card with Shift, Ctrl or Cmd: return true when it ticked instead of opening. */
  onModifierClick?: (event: MouseEvent<HTMLButtonElement>) => boolean;
  onOpen?: (asset: Asset) => void;
  /** Picker mode: the card chooses this asset (e.g. a logo for a form). Disabled assets stay unpickable. */
  onPick?: (asset: Asset) => void;
  actions?: readonly (readonly MenuAction[])[];
  className?: string;
}) {
  const state = assetState(asset, pending);
  const act = onPick ?? onOpen;
  const compact = layout === "list";
  const size =
    asset.sizeBytes === undefined ? null : formatBytes(asset.sizeBytes);
  const sub = [KIND[asset.kind].label, size].filter(Boolean).join(" · ");
  const body = (
    <>
      <Thumb asset={asset} compact={compact} />
      <span
        className={cn(
          "grid min-w-0 gap-0.5 text-left",
          !compact && "px-3 pt-2",
        )}
      >
        <span className="truncate text-sm font-medium">{asset.title}</span>
        <span className="truncate text-xs text-muted-foreground">{sub}</span>
        {asset.meta ? (
          <span className="truncate text-xs text-muted-foreground">
            {asset.meta}
          </span>
        ) : null}
        {asset.disabledReason ? (
          <span className="text-xs text-pretty text-warning">
            {asset.disabledReason}
          </span>
        ) : null}
      </span>
    </>
  );
  const bodyClass = cn(
    "min-w-0 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
    compact
      ? "flex flex-1 items-center gap-3 py-2"
      : "flex flex-col gap-0 overflow-hidden rounded-b-none",
  );
  return (
    <div
      data-slot="asset-card"
      data-layout={layout}
      data-selected={selected || undefined}
      aria-busy={pending || undefined}
      inert={pending || undefined}
      className={cn(
        "group/asset relative min-w-0 border bg-surface transition-[border-color,box-shadow,opacity] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
        compact
          ? "flex items-center gap-2 rounded-lg px-3"
          : "flex flex-col rounded-xl pb-2 shadow-[var(--depth-sm)]",
        selected ? "border-primary ring-1 ring-primary" : "border-edge",
        pending && "opacity-60",
        className,
      )}
    >
      {onSelect ? (
        <Checkbox
          checked={selected ?? false}
          aria-label={`Select ${asset.title}`}
          onClick={onCheckboxClick}
          onCheckedChange={(c) => onSelect(c === true)}
          className={cn("bg-surface", !compact && "absolute top-2 left-2 z-10")}
        />
      ) : null}
      {act ? (
        <button
          type="button"
          onMouseDown={(e) => {
            if (onModifierClick && e.shiftKey) e.preventDefault();
          }}
          onClick={(e) => {
            if (onModifierClick?.(e)) return;
            if (!state.disabled) act(asset);
          }}
          aria-disabled={state.disabled || undefined}
          aria-label={`${onPick ? "Choose" : "Open"} ${asset.title}${state.reason ? `. ${state.reason}` : ""}`}
          className={cn(
            bodyClass,
            state.disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          )}
        >
          {body}
        </button>
      ) : (
        <div className={bodyClass}>{body}</div>
      )}
      <div
        className={cn(
          "flex items-center gap-1",
          compact ? "shrink-0" : "absolute top-2 right-2 z-10",
        )}
      >
        {asset.badge}
        {actions && actions.length > 0 ? (
          <ActionMenu groups={actions} label={`Actions for ${asset.title}`} />
        ) : null}
      </div>
      {pending ? (
        <Loader2Icon
          aria-hidden
          className="absolute top-1/2 left-1/2 size-5 -translate-1/2 animate-spin text-muted-foreground motion-reduce:animate-none"
        />
      ) : null}
    </div>
  );
}

export function AssetGrid({
  items,
  label = "assets",
  layout = "grid",
  onLayoutChange,
  selectedIds,
  onSelectionChange,
  pendingIds,
  onOpen,
  onPick,
  actions,
  loading,
  error,
  onRetry,
  empty,
  className,
}: {
  items: readonly Asset[];
  /** Plural noun for announcements and empty copy. */
  label?: string;
  layout?: AssetLayout;
  /** Shows the grid/list toggle when given. */
  onLayoutChange?: (layout: AssetLayout) => void;
  selectedIds?: ReadonlySet<string>;
  /** Enables checkboxes and the select-all bar. */
  onSelectionChange?: (next: Set<string>) => void;
  pendingIds?: ReadonlySet<string>;
  onOpen?: (asset: Asset) => void;
  /** Picker mode: clicking a card chooses it (see AssetCard). */
  onPick?: (asset: Asset) => void;
  actions?: (asset: Asset) => readonly (readonly MenuAction[])[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  empty?: ReactNode;
  className?: string;
}) {
  const ids = items.map((a) => a.id);
  const selected = selectedIds ?? new Set<string>();
  const selectable = Boolean(onSelectionChange);
  const range = useRangeSelect({
    orderedIds: ids,
    selected,
    onChange: (next) => onSelectionChange?.(next),
  });
  return (
    <div
      data-slot="asset-grid"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {selectable || onLayoutChange ? (
        <div className="flex min-w-0 items-center gap-2">
          {selectable ? (
            <SelectAllBar
              className="flex-1"
              state={selectAllState(ids, selected)}
              selectedCount={ids.filter((id) => selected.has(id)).length}
              total={ids.length}
              label={label}
              onToggle={(on) => onSelectionChange?.(setAll(selected, ids, on))}
            />
          ) : (
            <span className="flex-1" />
          )}
          {onLayoutChange ? (
            <ViewToggle
              label="Layout"
              value={layout}
              options={LAYOUTS}
              onChange={onLayoutChange}
            />
          ) : null}
        </div>
      ) : null}
      <ViewState
        label={label}
        count={loading ? 0 : items.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton={layout === "grid" ? "cards" : "list"}
        empty={empty}
      >
        <ul
          aria-label={label}
          className={cn(
            "grid gap-3",
            layout === "grid"
              ? "grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]"
              : "grid-cols-1 gap-2",
          )}
        >
          {items.map((asset) => (
            <li key={asset.id} className="min-w-0">
              <AssetCard
                asset={asset}
                layout={layout}
                selected={selectable ? selected.has(asset.id) : undefined}
                pending={pendingIds?.has(asset.id)}
                onSelect={
                  selectable ? (on) => range.toggle(asset.id, on) : undefined
                }
                onCheckboxClick={selectable ? range.captureMods : undefined}
                onModifierClick={
                  selectable && !onPick
                    ? (e) => range.clickItem(asset.id, e)
                    : undefined
                }
                onOpen={onOpen}
                onPick={onPick}
                actions={actions?.(asset)}
              />
            </li>
          ))}
        </ul>
      </ViewState>
    </div>
  );
}
