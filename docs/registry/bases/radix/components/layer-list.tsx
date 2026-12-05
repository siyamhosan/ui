"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  EyeIcon,
  EyeOffIcon,
  GripVerticalIcon,
  LockIcon,
  LockOpenIcon,
} from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  cleanName,
  dropIndexAt,
  moveId,
  moveToDrop,
  positionAnnouncement,
  stepId,
  tabStopId,
} from "@/registry/bases/radix/components/layer-list-logic";
import {
  ViewState,
  type ViewStateProps,
} from "@/registry/bases/radix/components/view-state";
import { useFlip } from "@/registry/bases/radix/lib/use-flip";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Input } from "@/registry/bases/radix/ui/input";

export type Layer = {
  id: string;
  name: string;
  icon?: ReactNode;
  hidden?: boolean;
  locked?: boolean;
  /** A quiet second line under the name ("Hidden until results are out"). */
  description?: string;
  /** Trailing chips with words ("Required", "Fix", "Compact"). */
  chips?: ReactNode;
  /** Full accessible name of the row; default name plus hidden / locked. */
  accessibleName?: string;
};

/** Words of the move buttons; default "Bring forward" / "Send backward" (canvas layers). */
export type LayerMoveLabels = {
  up: (name: string) => string;
  down: (name: string) => string;
};

const LAYER_MOVES: LayerMoveLabels = {
  up: () => "Bring forward",
  down: () => "Send backward",
};

export function LayerList({
  layers,
  selectedId,
  onSelect,
  onToggleHidden,
  onToggleLock,
  onRename,
  onReorder,
  onDelete,
  onAnnounce,
  draggable,
  moveLabels = LAYER_MOVES,
  loading,
  error,
  onRetry,
  emptyState,
  label = "Layers",
  className,
}: {
  layers: readonly Layer[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleHidden?: (id: string) => void;
  onToggleLock?: (id: string) => void;
  onRename?: (id: string, name: string) => void;
  /** Full new order of ids, front first. */
  onReorder?: (ids: string[]) => void;
  /** Delete on the focused row. */
  onDelete?: (id: string) => void;
  /** One sentence per move, for a status region. */
  onAnnounce?: (message: string) => void;
  /** Pointer drag on a grip handle (needs `onReorder`). */
  draggable?: boolean;
  moveLabels?: LayerMoveLabels;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyState?: ViewStateProps["emptyState"];
  /** Accessible name of the list. */
  label?: string;
  className?: string;
}) {
  const ids = layers.map((l) => l.id);
  const register = useFlip(ids);
  const [renaming, setRenaming] = useState<string | null>(null);
  const rows = useRef(new Map<string, HTMLButtonElement>());
  const focusAfter = useRef<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<{
    id: string;
    pointerId: number;
    drop: number;
  } | null>(null);
  const nameOf = (id: string) => layers.find((l) => l.id === id)?.name ?? id;

  // Keep focus on the moved row after the reorder re-renders.
  useEffect(() => {
    if (focusAfter.current) rows.current.get(focusAfter.current)?.focus();
    focusAfter.current = null;
  }, [ids.join("|")]);

  const move = (id: string, dir: -1 | 1) => {
    const next = moveId(ids, id, dir);
    if (next.join() === ids.join()) return;
    focusAfter.current = id;
    onReorder?.(next);
    onAnnounce?.(positionAnnouncement(nameOf(id), next, id));
  };

  const dropAt = (clientY: number) => {
    const rows = [...(list.current?.children ?? [])].filter(
      (n): n is HTMLElement =>
        n instanceof HTMLElement && n.dataset.layerRow !== undefined,
    );
    return dropIndexAt(
      rows.map((row) => {
        const rect = row.getBoundingClientRect();
        return rect.top + rect.height / 2;
      }),
      clientY,
    );
  };
  const startDrag = (e: PointerEvent<HTMLElement>, id: string) => {
    if (!onReorder || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelect(id);
    setDrag({ id, pointerId: e.pointerId, drop: ids.indexOf(id) });
  };
  const moveDrag = (e: PointerEvent<HTMLElement>) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const drop = dropAt(e.clientY);
    if (drop !== drag.drop) setDrag({ ...drag, drop });
  };
  const endDrag = (e: PointerEvent<HTMLElement>) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const next = moveToDrop(ids, drag.id, drag.drop);
    setDrag(null);
    if (next.join() === ids.join()) return;
    focusAfter.current = drag.id;
    onReorder?.(next);
    onAnnounce?.(positionAnnouncement(nameOf(drag.id), next, drag.id));
  };
  // Escape cancels a drag in progress.
  useEffect(() => {
    if (!drag) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setDrag(null);
      onAnnounce?.("Move cancelled.");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drag, onAnnounce]);

  const onKeyDown = (e: KeyboardEvent, l: Layer) => {
    if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      if (onReorder) move(l.id, e.key === "ArrowUp" ? -1 : 1);
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const to = stepId(ids, l.id, e.key === "ArrowUp" ? -1 : 1);
      if (to) {
        onSelect(to);
        rows.current.get(to)?.focus();
      }
    } else if ((e.key === "Delete" || e.key === "Backspace") && onDelete) {
      e.preventDefault();
      onDelete(l.id);
    } else if (e.key === "F2" && onRename) {
      e.preventDefault();
      setRenaming(l.id);
    }
  };

  const tabStop = tabStopId(
    layers.map((l) => l.id),
    selectedId,
  );

  return (
    <ViewState
      label="layers"
      count={layers.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="list"
      skeletonRows={4}
      emptyState={{ title: "No layers yet", ...emptyState }}
      className={className}
    >
      <ul
        ref={list}
        data-slot="layer-list"
        data-dragging={drag ? "" : undefined}
        aria-label={label}
        className="relative flex min-w-0 flex-col gap-0.5"
      >
        {layers.map((l, i) => {
          const selected = l.id === selectedId;
          return (
            <li
              key={l.id}
              ref={register(l.id)}
              data-layer-row=""
              data-selected={selected || undefined}
              className={cn(
                "group/layer relative flex min-h-9 min-w-0 items-center gap-1 rounded-md px-1 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-strong)] hover:bg-accent/60",
                selected && "bg-accent",
                l.hidden && "text-muted-foreground",
                drag?.id === l.id && "opacity-60",
              )}
            >
              {drag &&
              drag.drop === i &&
              drag.drop !== ids.indexOf(drag.id) &&
              drag.drop !== ids.indexOf(drag.id) + 1 ? (
                <DropLine edge="top" />
              ) : null}
              {drag &&
              i === layers.length - 1 &&
              drag.drop === layers.length &&
              drag.id !== l.id ? (
                <DropLine edge="bottom" />
              ) : null}
              {draggable && onReorder ? (
                <span
                  aria-hidden
                  data-slot="layer-handle"
                  onPointerDown={(e) => startDrag(e, l.id)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={() => setDrag(null)}
                  className="grid h-9 w-5 shrink-0 cursor-grab touch-none place-items-center text-muted-foreground hover:text-foreground active:cursor-grabbing max-lg:h-11 max-lg:w-8 [&_svg]:size-4"
                >
                  <GripVerticalIcon />
                </span>
              ) : null}
              {renaming === l.id ? (
                <RenameInput
                  name={l.name}
                  onDone={(next) => {
                    setRenaming(null);
                    const clean =
                      next === null ? null : cleanName(next, l.name);
                    if (clean) onRename?.(l.id, clean);
                    requestAnimationFrame(() =>
                      rows.current.get(l.id)?.focus(),
                    );
                  }}
                />
              ) : (
                <button
                  type="button"
                  ref={(n) => {
                    if (n) rows.current.set(l.id, n);
                    else rows.current.delete(l.id);
                  }}
                  aria-pressed={selected}
                  aria-label={
                    l.accessibleName ??
                    `${l.name}${l.hidden ? ", hidden" : ""}${l.locked ? ", locked" : ""}`
                  }
                  aria-keyshortcuts={
                    onReorder ? "Alt+ArrowUp Alt+ArrowDown" : undefined
                  }
                  tabIndex={l.id === tabStop ? 0 : -1}
                  onClick={() => onSelect(l.id)}
                  onDoubleClick={() => onRename && setRenaming(l.id)}
                  onKeyDown={(e) => onKeyDown(e, l)}
                  className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-sm px-1 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                >
                  {l.icon ? (
                    <span
                      aria-hidden
                      className="shrink-0 text-muted-foreground [&_svg]:size-4"
                    >
                      {l.icon}
                    </span>
                  ) : null}
                  <span className="flex min-w-0 flex-col">
                    <span
                      className={cn(
                        "truncate",
                        selected && "font-medium",
                        l.hidden && "line-through decoration-1",
                      )}
                    >
                      {l.name}
                    </span>
                    {l.description ? (
                      <span className="truncate text-xs text-muted-foreground">
                        {l.description}
                      </span>
                    ) : null}
                  </span>
                </button>
              )}
              {l.chips ? (
                <span className="flex shrink-0 items-center gap-1">
                  {l.chips}
                </span>
              ) : null}
              {selected && onReorder ? (
                <>
                  <IconButton
                    size="xs"
                    tooltip
                    aria-label={moveLabels.up(l.name)}
                    icon={<ArrowUpIcon />}
                    disabled={i === 0}
                    className="max-lg:size-11"
                    onClick={() => move(l.id, -1)}
                  />
                  <IconButton
                    size="xs"
                    tooltip
                    aria-label={moveLabels.down(l.name)}
                    icon={<ArrowDownIcon />}
                    disabled={i === layers.length - 1}
                    className="max-lg:size-11"
                    onClick={() => move(l.id, 1)}
                  />
                </>
              ) : null}
              {onToggleLock ? (
                <IconButton
                  size="xs"
                  tooltip
                  aria-label={`Lock ${l.name}`}
                  aria-pressed={Boolean(l.locked)}
                  icon={l.locked ? <LockIcon /> : <LockOpenIcon />}
                  className={cn(
                    !l.locked &&
                      "opacity-40 group-hover/layer:opacity-100 focus-visible:opacity-100",
                  )}
                  onClick={() => onToggleLock(l.id)}
                />
              ) : null}
              {onToggleHidden ? (
                <IconButton
                  size="xs"
                  tooltip
                  aria-label={`Hide ${l.name}`}
                  aria-pressed={Boolean(l.hidden)}
                  icon={l.hidden ? <EyeOffIcon /> : <EyeIcon />}
                  className={cn(
                    !l.hidden &&
                      "opacity-40 group-hover/layer:opacity-100 focus-visible:opacity-100",
                  )}
                  onClick={() => onToggleHidden(l.id)}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </ViewState>
  );
}

function DropLine({ edge }: { edge: "top" | "bottom" }) {
  return (
    <span
      aria-hidden
      data-slot="layer-drop-line"
      className={cn(
        "pointer-events-none absolute inset-x-1 h-0.5 rounded-full bg-primary forced-colors:bg-[Highlight]",
        edge === "top" ? "-top-px" : "-bottom-px",
      )}
    />
  );
}

function RenameInput({
  name,
  onDone,
}: {
  name: string;
  /** `null` = cancelled. */
  onDone: (next: string | null) => void;
}) {
  const [draft, setDraft] = useState(name);
  const done = useRef(false);
  const finish = (v: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(v);
  };
  return (
    <Input
      autoFocus
      aria-label={`Rename ${name}`}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => finish(draft)}
      onKeyDown={(e) => {
        if (e.key === "Enter") finish(draft);
        else if (e.key === "Escape") finish(null);
      }}
      className="h-8 min-w-0 flex-1"
    />
  );
}
