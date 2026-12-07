"use client";

import { ExternalLinkIcon, ImageOffIcon } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { TruncatedText } from "@/registry/bases/radix/components/hint";
import {
  ImagePreviewContext,
  type ShowImage,
} from "@/registry/bases/radix/components/image-preview-context";
import { isTextEntryTarget } from "@/registry/bases/radix/components/use-editor-shortcuts";
import {
  stageTouchAction,
  useZoomPan,
} from "@/registry/bases/radix/components/use-zoom-pan";
import { ZoomControls } from "@/registry/bases/radix/components/zoom-controls";
import { stepZoom } from "@/registry/bases/radix/components/zoom-controls-logic";
import { actualScale } from "@/registry/bases/radix/components/zoom-pan-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/radix/ui/dialog";

export type LightboxImage = {
  id: string;
  src: string;
  alt: string;
  /** Heading shown above the image; defaults to `alt`. */
  title?: string;
  /** Extra content shown in a details column beside the image. */
  meta?: ReactNode;
};

type StageApi = {
  zoom(dir: 1 | -1): void;
  fit(): void;
  actual(): void;
};

const clampIndex = (index: number, length: number) =>
  length <= 0 ? 0 : Math.min(Math.max(Math.trunc(index) || 0, 0), length - 1);

const STAGE_BOX =
  "relative min-h-0 overflow-hidden rounded-lg border border-edge bg-muted/30";

// Browsers block top-level navigation to data: URLs, so those can only be downloaded.
const opensInTab = (image: LightboxImage) =>
  Boolean(image.src) && !/^\s*data:/i.test(image.src);

function Thumbnail({ image }: { image: LightboxImage }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (failedSrc === image.src)
    return (
      <ImageOffIcon aria-hidden className="size-6 text-muted-foreground" />
    );
  return (
    <img
      src={image.src}
      alt=""
      loading="lazy"
      onError={() => setFailedSrc(image.src)}
      className="size-full object-cover"
    />
  );
}

function Filmstrip({
  images,
  index,
  onIndex,
}: {
  images: readonly LightboxImage[];
  index: number;
  onIndex(next: number): void;
}) {
  const strip = useRef<HTMLUListElement>(null);
  // The DOM is read here, so the index is the only dependency.
  useEffect(() => {
    strip.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [index]);
  return (
    <ul
      ref={strip}
      data-slot="image-lightbox-filmstrip"
      aria-label="All images"
      className="flex h-16 min-w-0 gap-2 overflow-x-auto overscroll-contain"
    >
      {images.map((image, i) => (
        <li key={image.id} className="shrink-0">
          <button
            type="button"
            aria-label={`${image.title ?? image.alt}, image ${i + 1} of ${images.length}`}
            aria-current={i === index}
            onClick={() => onIndex(i)}
            className={cn(
              "grid size-16 cursor-pointer place-items-center overflow-hidden rounded-md border bg-muted/30 transition-[border-color,opacity] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] outline-none focus-visible:ring-2 focus-visible:ring-ring",
              i === index
                ? "border-foreground"
                : "border-edge opacity-70 hover:opacity-100",
            )}
          >
            <Thumbnail image={image} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function ImageStage({
  image,
  apiRef,
}: {
  image: LightboxImage;
  apiRef: Ref<StageApi>;
}) {
  const stageEl = useRef<HTMLDivElement>(null);
  const imgEl = useRef<HTMLImageElement>(null);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const { fit, view, smooth, dragging, zoomTo, reset, handlers, zoomed } =
    useZoomPan(stageEl, natural);

  const readNatural = (img: HTMLImageElement) =>
    setNatural({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });

  // A cached image can finish loading before React attaches onLoad.
  useEffect(() => {
    const img = imgEl.current;
    if (img?.complete && img.naturalWidth) readNatural(img);
  }, [image.src]);

  // Re-created every render on purpose: the commands close over the latest view.
  useImperativeHandle(apiRef, () => ({
    zoom: (dir) => zoomTo(stepZoom(view.scale, dir)),
    fit: reset,
    actual: () => natural && zoomTo(actualScale(natural, fit)),
  }));

  return (
    <>
      <div
        data-slot="image-lightbox-toolbar"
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
        data-slot="image-lightbox-stage"
        role="group"
        aria-label={`Preview of ${image.alt}`}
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
            aria-label={`${image.alt} could not be loaded`}
            className="grid place-items-center gap-1 text-xs text-muted-foreground"
          >
            <ImageOffIcon aria-hidden className="size-6" />
            Image unavailable
          </div>
        ) : (
          <img
            ref={imgEl}
            src={image.src}
            alt={image.alt}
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

export type ImageLightboxProps = {
  images: readonly LightboxImage[];
  /** Current image. Clamped into the list, so a stale index never breaks. */
  index: number;
  onIndexChange(next: number): void;
  open: boolean;
  onOpenChange(open: boolean): void;
  /** Element to focus on close (the thumbnail that opened it). */
  returnFocus?: RefObject<HTMLElement | null>;
  /** Adds an "Open original" link (new tab) for an image with a known URL. */
  openOriginal?: boolean;
};

export function ImageLightbox({
  images,
  index,
  onIndexChange,
  open,
  onOpenChange,
  returnFocus,
  openOriginal,
}: ImageLightboxProps) {
  const stageApi = useRef<StageApi>(null);
  const safe = clampIndex(index, images.length);
  const image = images[safe];
  const go = (delta: number) =>
    onIndexChange(clampIndex(safe + delta, images.length));
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTextEntryTarget(e.target)) return;
    const stage = stageApi.current;
    if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (!stage) return;
    else if (e.key === "+" || e.key === "=") stage.zoom(1);
    else if (e.key === "-") stage.zoom(-1);
    else if (e.key === "0") stage.fit();
    else if (e.key === "1") stage.actual();
    else return;
    e.preventDefault();
  };

  return (
    <Dialog open={open && image !== undefined} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="image-lightbox"
        // Fixed height: the stage, details column and filmstrip never resize between images.
        className="h-[min(92dvh,46rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-3 overflow-hidden sm:max-w-5xl"
        onKeyDown={onKeyDown}
        onCloseAutoFocus={(e) => {
          const el = returnFocus?.current;
          if (el?.isConnected) {
            e.preventDefault();
            el.focus();
          }
        }}
      >
        {image ? (
          <>
            <DialogHeader className="pr-8">
              <DialogTitle>
                <TruncatedText>{image.title ?? image.alt}</TruncatedText>
              </DialogTitle>
              <DialogDescription asChild>
                <div className="flex h-8 items-center gap-3">
                  {images.length > 1 ? (
                    <span
                      aria-live="polite"
                      className="shrink-0 text-xs tabular-nums"
                    >
                      {safe + 1} of {images.length}
                    </span>
                  ) : null}
                  <span className="hidden truncate text-xs sm:inline">
                    {images.length > 1 ? "Arrow keys switch images, " : ""}+ - 0
                    1 zoom
                  </span>
                  {openOriginal && opensInTab(image) ? (
                    <Button
                      asChild
                      variant="outline"
                      size="xs"
                      className="ml-auto shrink-0"
                    >
                      <a
                        href={image.src}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLinkIcon aria-hidden />
                        Open original
                      </a>
                    </Button>
                  ) : null}
                </div>
              </DialogDescription>
            </DialogHeader>
            <div
              className={cn(
                "grid min-h-0 min-w-0 gap-4 overflow-y-auto overscroll-contain lg:overflow-hidden",
                image.meta && "lg:grid-cols-[minmax(0,1fr)_16rem]",
              )}
            >
              <div className="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-2">
                <ImageStage key={image.id} image={image} apiRef={stageApi} />
              </div>
              {image.meta ? (
                <div className="grid min-h-0 min-w-0 content-start gap-3 text-sm lg:overflow-y-auto">
                  {image.meta}
                </div>
              ) : null}
            </div>
            {images.length > 1 ? (
              <Filmstrip images={images} index={safe} onIndex={onIndexChange} />
            ) : (
              <div />
            )}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/** Controls an image lightbox imperatively; spread `lb.props` into `ImageLightbox` once. */
export function useImageLightbox() {
  const [state, setState] = useState<{
    images: readonly LightboxImage[];
    index: number;
    open: boolean;
  }>({ images: [], index: 0, open: false });
  const opener = useRef<HTMLElement | null>(null);
  const show = useCallback(
    (
      images: readonly LightboxImage[],
      index = 0,
      from?: HTMLElement | null,
    ) => {
      opener.current = from ?? (document.activeElement as HTMLElement | null);
      setState({ images, index, open: true });
    },
    [],
  );
  const props: ImageLightboxProps = {
    images: state.images,
    index: state.index,
    open: state.open,
    onIndexChange: (index) => setState((s) => ({ ...s, index })),
    onOpenChange: (open) => setState((s) => ({ ...s, open })),
    returnFocus: opener,
  };
  return { show, close: () => setState((s) => ({ ...s, open: false })), props };
}

export function ImagePreviewProvider({ children }: { children: ReactNode }) {
  const lb = useImageLightbox();
  const { show: showImages } = lb;
  const show = useCallback<ShowImage>(
    (image, from) =>
      showImages([{ id: image.src, src: image.src, alt: image.name }], 0, from),
    [showImages],
  );
  return (
    <ImagePreviewContext.Provider value={show}>
      {children}
      <ImageLightbox {...lb.props} />
    </ImagePreviewContext.Provider>
  );
}
