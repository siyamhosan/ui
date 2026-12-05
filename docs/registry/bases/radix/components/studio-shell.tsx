"use client";

import {
  type CSSProperties,
  type ReactNode,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useDefaultLayout } from "react-resizable-panels";

import {
  SegmentedControl,
  type SegmentedOption,
} from "@/registry/bases/radix/components/segmented-control";
import { useFillHeight } from "@/registry/bases/radix/components/use-fill-height";
import { deviceStorage } from "@/registry/bases/radix/lib/shared-computer";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/bases/radix/ui/resizable";

export type StudioPanel = "layers" | "canvas" | "properties";
type Panel = StudioPanel;

const WIDE = "(min-width: 1024px)";
const subscribeWide = (cb: () => void) => {
  const mql = window.matchMedia(WIDE);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
// False on the server, so the first paint is the stacked layout.
function useWide() {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

// Panel sizes use device storage: memory on a shared computer, cleared at sign-out.
const safeStorage = {
  getItem: (key: string) => deviceStorage.getItem(key),
  setItem: (key: string, value: string) => deviceStorage.setItem(key, value),
};
const memoryStorage = { getItem: () => null, setItem: () => {} };

const sidePanel =
  "h-full min-h-0 min-w-0 overflow-y-auto rounded-xl border border-edge bg-surface shadow-[var(--depth-md)] p-2";

function ResizableFrame({
  autoSaveId,
  canvas,
  layers,
  properties,
  layersLabel,
  propertiesLabel,
  className,
}: {
  autoSaveId?: string;
  canvas: ReactNode;
  layers?: ReactNode;
  properties?: ReactNode;
  layersLabel: string;
  propertiesLabel: string;
  className?: string;
}) {
  const panelIds = [
    ...(layers ? ["layers"] : []),
    "canvas",
    ...(properties ? ["properties"] : []),
  ];
  const saved = useDefaultLayout({
    id: autoSaveId ?? "studio-shell",
    panelIds,
    storage: autoSaveId ? safeStorage : memoryStorage,
  });
  // The panel group sets an inline `height: 100%`, so a height class on it is
  // ignored: size a wrapper instead and let the group fill it.
  return (
    <div data-slot="studio-resizable" className={cn("min-w-0", className)}>
      <ResizablePanelGroup
        orientation="horizontal"
        id={autoSaveId ?? "studio-shell"}
        defaultLayout={saved.defaultLayout}
        onLayoutChanged={saved.onLayoutChanged}
        className="h-full"
      >
        {layers ? (
          <>
            <ResizablePanel
              id="layers"
              defaultSize={224}
              minSize={160}
              maxSize={420}
            >
              <aside
                aria-label={layersLabel}
                data-slot="studio-layers"
                className={sidePanel}
              >
                {layers}
              </aside>
            </ResizablePanel>
            <ResizableHandle
              aria-label={`Resize ${layersLabel}`}
              className="mx-1.5"
            />
          </>
        ) : null}
        <ResizablePanel id="canvas" minSize="40%">
          <div className="h-full min-h-0 min-w-0 [&>*]:h-full">{canvas}</div>
        </ResizablePanel>
        {properties ? (
          <>
            <ResizableHandle
              aria-label={`Resize ${propertiesLabel}`}
              className="mx-1.5"
            />
            <ResizablePanel
              id="properties"
              defaultSize={288}
              minSize={200}
              maxSize={480}
            >
              <aside
                aria-label={propertiesLabel}
                data-slot="studio-properties"
                className={sidePanel}
              >
                {properties}
              </aside>
            </ResizablePanel>
          </>
        ) : null}
      </ResizablePanelGroup>
    </div>
  );
}

export function StudioShell({
  toolbar,
  canvas,
  layers,
  properties,
  strip,
  layersLabel = "Layers",
  propertiesLabel = "Properties",
  height = "28rem",
  resizable,
  autoSaveId,
  minHeightRem = 30,
  canvasLabel,
  panel: controlledPanel,
  onPanelChange,
  className,
}: {
  toolbar: ReactNode;
  canvas: ReactNode;
  layers?: ReactNode;
  properties?: ReactNode;
  strip?: ReactNode;
  layersLabel?: string;
  propertiesLabel?: string;
  /** CSS height of the working area: `fill` takes the parent's height, `well` ends at the page well's bottom. */
  height?: string;
  /** Smallest shell height for `height="well"`. Default 30 (rem). */
  minHeightRem?: number;
  /** Below lg, the canvas becomes one of the switch's panels, with this label. */
  canvasLabel?: string;
  /** Controlled switch (below lg). */
  panel?: StudioPanel;
  onPanelChange?: (panel: StudioPanel) => void;
  /** Draggable panel widths from lg up. */
  resizable?: boolean;
  /** Storage key that remembers the resized widths (needs `resizable`). */
  autoSaveId?: string;
  className?: string;
}) {
  const [ownPanel, setOwnPanel] = useState<Panel>(
    layers ? "layers" : canvasLabel ? "canvas" : "properties",
  );
  const panel = controlledPanel ?? ownPanel;
  const setPanel = (next: Panel) => {
    setOwnPanel(next);
    onPanelChange?.(next);
  };
  const wide = useWide();
  const rootRef = useRef<HTMLDivElement>(null);
  const well = height === "well";
  const wellHeight = useFillHeight(rootRef, {
    enabled: well,
    minRem: minHeightRem,
    media: WIDE,
  });
  // A measured well height behaves like a sized parent: fill it.
  const fill = height === "fill" || (well && wellHeight !== undefined);
  const options: SegmentedOption<Panel>[] = [];
  if (layers) options.push({ value: "layers", label: layersLabel });
  if (canvasLabel) options.push({ value: "canvas", label: canvasLabel });
  if (properties) options.push({ value: "properties", label: propertiesLabel });
  const cols = cn(
    "lg:grid-cols-[minmax(0,1fr)]",
    layers &&
      properties &&
      "lg:grid-cols-[min(14rem,25%)_minmax(0,1fr)_min(18rem,30%)]",
    layers && !properties && "lg:grid-cols-[min(14rem,25%)_minmax(0,1fr)]",
    !layers && properties && "lg:grid-cols-[minmax(0,1fr)_min(18rem,30%)]",
  );
  const side = (id: Panel, label: string, node: ReactNode) =>
    node ? (
      <aside
        aria-label={label}
        data-slot={`studio-${id}`}
        className={cn(
          "min-h-0 min-w-0 overflow-y-auto rounded-xl border border-edge bg-surface p-2 shadow-[var(--depth-md)] lg:block",
          id === "layers" && "lg:order-first",
          panel === id
            ? cn("block", !canvasLabel && "max-lg:max-h-72")
            : "hidden",
        )}
      >
        {node}
      </aside>
    ) : null;
  return (
    <div
      ref={rootRef}
      data-slot="studio-shell"
      style={
        {
          "--shell-h": fill || well ? "60dvh" : height,
          height: wellHeight,
        } as CSSProperties
      }
      className={cn(
        "flex min-w-0 flex-col gap-3",
        fill && "h-full min-h-0",
        className,
      )}
    >
      {toolbar}
      {resizable && wide ? (
        <ResizableFrame
          autoSaveId={autoSaveId}
          canvas={canvas}
          layers={layers}
          properties={properties}
          layersLabel={layersLabel}
          propertiesLabel={propertiesLabel}
          className={fill ? "min-h-0 flex-1" : "h-[var(--shell-h)]"}
        />
      ) : (
        <div
          className={cn(
            "grid min-w-0 gap-3",
            fill ? "lg:min-h-0 lg:flex-1" : "lg:h-[var(--shell-h)]",
            cols,
          )}
        >
          <div
            className={cn(
              "h-[var(--shell-h)] min-h-0 min-w-0 lg:h-auto [&>*]:h-full",
              canvasLabel && panel !== "canvas" && "max-lg:hidden",
            )}
          >
            {canvas}
          </div>
          {options.length > 1 ? (
            <SegmentedControl<Panel>
              className={cn("lg:hidden", canvasLabel && "order-first")}
              label="Side panel"
              size="sm"
              value={panel}
              onChange={setPanel}
              options={options}
            />
          ) : null}
          {side("layers", layersLabel, layers)}
          {side("properties", propertiesLabel, properties)}
        </div>
      )}
      {strip ? (
        <section
          data-slot="studio-strip"
          className="min-w-0 overflow-x-auto rounded-xl border border-edge bg-surface shadow-[var(--depth-md)]"
        >
          {strip}
        </section>
      ) : null}
    </div>
  );
}
