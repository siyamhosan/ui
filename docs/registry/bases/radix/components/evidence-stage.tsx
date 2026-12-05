"use client";

import { ImageOffIcon, LinkIcon, Loader2Icon } from "lucide-react";
import {
  type Ref,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

import type { EvidenceItem } from "@/registry/bases/radix/components/evidence-viewer-logic";

import {
  actualScale,
  pdfSrc,
  type Size,
} from "@/registry/bases/radix/components/evidence-zoom-logic";
import { srcCache } from "@/registry/bases/radix/components/resolved-src-cache";
import {
  stageTouchAction,
  useZoomPan,
} from "@/registry/bases/radix/components/use-zoom-pan";
import { ZoomControls } from "@/registry/bases/radix/components/zoom-controls";
import { stepZoom } from "@/registry/bases/radix/components/zoom-controls-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type ResolvedItem = {
  /** The item with `src` filled in once `resolveSrc` has finished. */
  item: EvidenceItem;
  status: "ready" | "loading" | "error";
  retry(): void;
};

/** Resolves an item's signed source on demand; items without `resolveSrc` are ready at once. */
export function useResolvedItem(
  item: EvidenceItem,
  enabled = true,
): ResolvedItem {
  const [attempt, setAttempt] = useState(0);
  const [res, setRes] = useState<{
    id: string;
    attempt: number;
    src?: string;
  } | null>(null);
  const resolve = item.resolveSrc;
  const active = !!resolve && enabled;
  useEffect(() => {
    if (!resolve || !enabled) return;
    let live = true;
    srcCache
      .resolve(`${item.kind}:${item.id}:${item.name}`, resolve, attempt > 0)
      .then(
        (src) => live && setRes({ id: item.id, attempt, src }),
        () => live && setRes({ id: item.id, attempt }),
      );
    return () => {
      live = false;
    };
  }, [item.id, attempt, enabled]);
  const done =
    res && res.id === item.id && res.attempt === attempt ? res : null;
  const src = done?.src;
  const resolved = useMemo(() => (src ? { ...item, src } : item), [item, src]);
  const status = !active
    ? "ready"
    : !done
      ? "loading"
      : done.src
        ? "ready"
        : "error";
  return {
    item: resolved,
    status,
    retry: () => {
      setRes(null);
      setAttempt((a) => a + 1);
    },
  };
}

export function SrcLoading({ className }: { className?: string }) {
  return (
    <output
      aria-label="Loading file"
      className={cn(
        "grid place-items-center bg-muted/40 text-muted-foreground",
        className,
      )}
    >
      <Loader2Icon
        aria-hidden
        className="size-5 animate-spin motion-reduce:animate-none"
      />
    </output>
  );
}

export function EvidenceImage({
  item: source,
  decorative,
  className,
}: {
  item: EvidenceItem;
  /** The name is already shown beside it, so skip the alt text. */
  decorative?: boolean;
  className?: string;
}) {
  const resolved = useResolvedItem(source, source.kind === "image");
  const item = resolved.item;
  // Keyed by src so a replaced file gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (resolved.status === "loading")
    return <SrcLoading className={className} />;
  if (failedSrc === item.src || resolved.status === "error")
    return (
      <div
        role="img"
        aria-label={`${item.name} could not be loaded`}
        className={cn(
          "grid place-items-center gap-1 bg-muted/40 p-3 text-center text-xs text-muted-foreground",
          className,
        )}
      >
        <ImageOffIcon aria-hidden className="size-5" />
        Image unavailable
      </div>
    );
  return (
    <img
      src={item.src}
      alt={decorative ? "" : (item.alt ?? item.name)}
      loading="lazy"
      onError={() => setFailedSrc(item.src)}
      className={className}
    />
  );
}

export type StageApi = {
  zoom(dir: 1 | -1): void;
  fit(): void;
  actual(): void;
};

const STAGE_BOX =
  "relative min-h-0 overflow-hidden rounded-lg border border-edge bg-muted/30";

function PdfStage({ item }: { item: EvidenceItem }) {
  return (
    <div data-slot="evidence-stage" className={cn(STAGE_BOX, "h-72 lg:h-full")}>
      <object
        data={pdfSrc(item.src)}
        type="application/pdf"
        aria-label={item.name}
        className="size-full"
      >
        <LinkFallback
          item={item}
          message="This browser cannot show PDFs inline."
        />
      </object>
    </div>
  );
}

function LinkFallback({
  item,
  message,
}: {
  item: EvidenceItem;
  message: string;
}) {
  return (
    <div className="grid size-full place-content-center justify-items-center gap-3 p-6 text-center">
      <LinkIcon aria-hidden className="size-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{message}</p>
      <p className="max-w-full text-xs break-all text-muted-foreground">
        {item.src}
      </p>
    </div>
  );
}

function LinkStage({ item }: { item: EvidenceItem }) {
  return (
    <div data-slot="evidence-stage" className={cn(STAGE_BOX, "h-72 lg:h-full")}>
      <LinkFallback item={item} message="Links open in a new tab." />
    </div>
  );
}

function ImageStage({
  item,
  apiRef,
}: {
  item: EvidenceItem;
  apiRef: Ref<StageApi>;
}) {
  const stageEl = useRef<HTMLDivElement>(null);
  const imgEl = useRef<HTMLImageElement>(null);
  const [natural, setNatural] = useState<Size | null>(null);
  const [failed, setFailed] = useState(false);
  const { fit, view, smooth, dragging, zoomTo, reset, handlers, zoomed } =
    useZoomPan(stageEl, natural);

  const readNatural = (img: HTMLImageElement) =>
    setNatural({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });

  // A cached image can finish loading before React attaches onLoad.
  useEffect(() => {
    const img = imgEl.current;
    if (img?.complete && img.naturalWidth) readNatural(img);
  }, [item.src]);

  // Re-created every render on purpose: the commands close over the latest view.
  useImperativeHandle(apiRef, () => ({
    zoom: (dir) => zoomTo(stepZoom(view.scale, dir)),
    fit: reset,
    actual: () => natural && zoomTo(actualScale(natural, fit)),
  }));

  return (
    <>
      <div
        data-slot="evidence-toolbar"
        className="flex h-8 min-w-0 items-center gap-2"
      >
        <ZoomControls value={view.scale} onChange={zoomTo} />
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={!natural}
          onClick={reset}
        >
          Fit
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={!natural}
          onClick={() => natural && zoomTo(actualScale(natural, fit))}
        >
          1:1
        </Button>
        <span className="ml-auto hidden truncate text-xs text-muted-foreground sm:inline">
          Scroll or pinch to zoom, drag to pan
        </span>
      </div>
      <div
        ref={stageEl}
        data-slot="evidence-stage"
        role="group"
        aria-label={`Preview of ${item.name}`}
        aria-busy={!natural && !failed}
        className={cn(
          STAGE_BOX,
          "grid h-72 place-items-center select-none lg:h-full",
          zoomed
            ? dragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-zoom-in",
        )}
        style={{ touchAction: stageTouchAction(zoomed) }}
        {...handlers}
      >
        {failed ? (
          <div
            role="img"
            aria-label={`${item.name} could not be loaded`}
            className="grid place-items-center gap-1 text-xs text-muted-foreground"
          >
            <ImageOffIcon aria-hidden className="size-6" />
            Image unavailable
          </div>
        ) : (
          <img
            ref={imgEl}
            src={item.src}
            alt={item.alt ?? item.name}
            draggable={false}
            onLoad={(e) => readNatural(e.currentTarget)}
            onError={() => setFailed(true)}
            style={{
              width: natural ? fit.w : undefined,
              height: natural ? fit.h : undefined,
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            }}
            className={cn(
              "max-w-none opacity-0 will-change-transform",
              natural && "opacity-100",
              smooth &&
                !dragging &&
                "transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
            )}
          />
        )}
      </div>
    </>
  );
}

export function EvidenceStage({
  item,
  apiRef,
}: {
  item: EvidenceItem;
  apiRef: Ref<StageApi>;
}) {
  if (item.kind === "image") return <ImageStage item={item} apiRef={apiRef} />;
  return (
    <>
      <div className="h-8" aria-hidden />
      {item.kind === "pdf" ? (
        <PdfStage item={item} />
      ) : (
        <LinkStage item={item} />
      )}
    </>
  );
}
