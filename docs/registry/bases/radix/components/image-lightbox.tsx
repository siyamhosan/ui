"use client";

import {
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LinkIcon,
} from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  EvidenceImage,
  EvidenceStage,
  SrcLoading,
  type StageApi,
  useResolvedItem,
} from "@/registry/bases/radix/components/evidence-stage";
import {
  clampIndex,
  type EvidenceItem,
  hasDetails,
  imageItems,
  metaSummary,
  moveIndex,
  shortHash,
} from "@/registry/bases/radix/components/evidence-viewer-logic";
import { TruncatedText } from "@/registry/bases/radix/components/hint";
import {
  ImagePreviewContext,
  type ShowImage,
} from "@/registry/bases/radix/components/image-preview-context";
import {
  MetaItem,
  MetaList,
} from "@/registry/bases/radix/components/meta-list";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { isTextEntryTarget } from "@/registry/bases/radix/components/use-editor-shortcuts";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/radix/ui/dialog";

function Filmstrip({
  items,
  index,
  onIndex,
}: {
  items: readonly EvidenceItem[];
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
      data-slot="evidence-filmstrip"
      aria-label="All files"
      className="flex h-16 min-w-0 gap-2 overflow-x-auto overscroll-contain"
    >
      {items.map((it, i) => {
        const Icon = it.kind === "pdf" ? FileTextIcon : LinkIcon;
        return (
          <li key={it.id} className="shrink-0">
            <button
              type="button"
              aria-label={`${it.name}, file ${i + 1} of ${items.length}`}
              aria-current={i === index}
              onClick={() => onIndex(i)}
              className={cn(
                "grid size-16 cursor-pointer place-items-center overflow-hidden rounded-md border bg-muted/30 transition-[border-color,opacity] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i === index
                  ? "border-foreground"
                  : "border-edge opacity-70 hover:opacity-100",
              )}
            >
              {it.kind === "image" ? (
                <EvidenceImage
                  item={it}
                  decorative
                  className="size-full object-cover"
                />
              ) : (
                <Icon aria-hidden className="size-6 text-muted-foreground" />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// Browsers block top-level navigation to data: URLs, so those can only be downloaded.
function opensInTab(item: EvidenceItem) {
  return Boolean(item.src) && !/^\s*data:/i.test(item.src ?? "");
}

function LightboxBody({
  source,
  stageApi,
}: {
  source: EvidenceItem;
  stageApi: RefObject<StageApi | null>;
}) {
  const { item, status, retry } = useResolvedItem(source);
  const details = hasDetails(item);
  return (
    <div
      className={cn(
        "grid min-h-0 min-w-0 gap-4 overflow-y-auto overscroll-contain lg:overflow-hidden",
        details && "lg:grid-cols-[minmax(0,1fr)_16rem]",
      )}
    >
      <div className="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-2">
        {status === "ready" ? (
          <EvidenceStage key={item.id} item={item} apiRef={stageApi} />
        ) : (
          <>
            <div className="h-8" aria-hidden />
            <div className="grid min-h-0 place-items-center rounded-lg border border-edge bg-muted/30">
              {status === "loading" ? (
                <SrcLoading className="size-full" />
              ) : (
                <div
                  role="alert"
                  className="grid justify-items-center gap-2 p-4 text-center text-sm"
                >
                  <p className="text-muted-foreground">
                    Could not get a link to this file.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={retry}
                  >
                    Retry
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {details ? (
        <div className="grid min-h-0 min-w-0 content-start gap-3 lg:overflow-y-auto">
          <MetaList>
            <MetaItem label="Type">{item.kind.toUpperCase()}</MetaItem>
            <MetaItem label="Details" placeholder="Unknown">
              {metaSummary(item.meta)}
            </MetaItem>
            {item.uploadedBy ? (
              <MetaItem label="Added by">{item.uploadedBy}</MetaItem>
            ) : null}
            {item.uploadedAt ? (
              <MetaItem label="Added">
                <RelativeTime value={item.uploadedAt} />
              </MetaItem>
            ) : null}
            <MetaItem
              label="SHA-256"
              mono
              copy={item.meta?.sha256}
              placeholder="Not recorded"
            >
              {item.meta?.sha256 ? shortHash(item.meta.sha256) : null}
            </MetaItem>
          </MetaList>
          {item.text ? (
            <section className="grid gap-1">
              <h3 className="text-xs font-medium text-muted-foreground">
                Text found in file
              </h3>
              <pre
                // Lets keyboard users scroll this region.
                tabIndex={0}
                className="max-h-48 overflow-auto rounded-lg border border-edge bg-muted/40 p-2 font-mono text-xs whitespace-pre-wrap outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {item.text}
              </pre>
            </section>
          ) : null}
          {status === "ready" && item.src ? (
            <Button asChild variant="outline" size="sm">
              {item.kind === "link" && opensInTab(item) ? (
                <a href={item.src} target="_blank" rel="noopener noreferrer">
                  <ExternalLinkIcon aria-hidden />
                  Open in new tab
                </a>
              ) : (
                <a
                  href={item.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={item.name}
                >
                  <DownloadIcon aria-hidden />
                  Download
                </a>
              )}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export type ImageLightboxProps = {
  items: readonly EvidenceItem[];
  /** Current item. Clamped into the list, so a stale index never breaks. */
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
  items,
  index,
  onIndexChange,
  open,
  onOpenChange,
  returnFocus,
  openOriginal,
}: ImageLightboxProps) {
  const stageApi = useRef<StageApi>(null);
  const safe = clampIndex(index, items.length);
  const item = items[safe];
  const go = (delta: number) =>
    onIndexChange(moveIndex(safe, delta, items.length));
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
    <Dialog open={open && item !== undefined} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="image-lightbox"
        // Fixed height: the stage, side panel and filmstrip never resize between files.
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
        {item ? (
          <>
            <DialogHeader className="pr-8">
              <DialogTitle>
                <TruncatedText>{item.name}</TruncatedText>
              </DialogTitle>
              {item.caption ? (
                <p className="truncate text-sm text-muted-foreground">
                  {item.caption}
                </p>
              ) : null}
              <DialogDescription asChild>
                <div className="flex h-8 items-center gap-3">
                  {items.length > 1 ? (
                    <span
                      aria-live="polite"
                      className="shrink-0 text-xs tabular-nums"
                    >
                      {safe + 1} of {items.length}
                    </span>
                  ) : null}
                  <span className="hidden truncate text-xs sm:inline">
                    {items.length > 1 ? "Arrow keys switch files" : ""}
                    {items.length > 1 && item.kind === "image" ? ", " : ""}
                    {item.kind === "image" ? "+ - 0 1 zoom" : ""}
                  </span>
                  {openOriginal && item.kind === "image" && opensInTab(item) ? (
                    <Button
                      asChild
                      variant="outline"
                      size="xs"
                      className="ml-auto shrink-0"
                    >
                      <a
                        href={item.src}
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
            <LightboxBody key={item.id} source={item} stageApi={stageApi} />
            {items.length > 1 ? (
              <Filmstrip items={items} index={safe} onIndex={onIndexChange} />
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
    items: readonly EvidenceItem[];
    index: number;
    open: boolean;
  }>({ items: [], index: 0, open: false });
  const opener = useRef<HTMLElement | null>(null);
  const show = useCallback(
    (items: readonly EvidenceItem[], index = 0, from?: HTMLElement | null) => {
      opener.current = from ?? (document.activeElement as HTMLElement | null);
      setState({ items, index, open: true });
    },
    [],
  );
  const props: ImageLightboxProps = {
    items: state.items,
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
  const { show: showItems } = lb;
  const show = useCallback<ShowImage>(
    (image, from) =>
      showItems(imageItems([{ src: image.src, name: image.name }]), 0, from),
    [showItems],
  );
  return (
    <ImagePreviewContext.Provider value={show}>
      {children}
      <ImageLightbox {...lb.props} />
    </ImagePreviewContext.Provider>
  );
}
