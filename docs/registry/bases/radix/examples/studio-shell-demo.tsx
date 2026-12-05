"use client";

import { ImageIcon, MousePointer2Icon, TypeIcon } from "lucide-react";
import { useState } from "react";

import {
  CanvasViewport,
  useCanvasViewport,
} from "@/registry/bases/radix/components/canvas-viewport";
import {
  type Layer,
  LayerList,
} from "@/registry/bases/radix/components/layer-list";
import {
  PropertiesPanel,
  PropertyRow,
  PropertySection,
} from "@/registry/bases/radix/components/properties-panel";
import { StudioShell } from "@/registry/bases/radix/components/studio-shell";
import { StudioToolbar } from "@/registry/bases/radix/components/studio-toolbar";
import { Input } from "@/registry/bases/radix/ui/input";

const DESIGN = { w: 1280, h: 720 } as const;

const INITIAL: Layer[] = [
  { id: "title", name: "Title", icon: <TypeIcon /> },
  { id: "teams", name: "Team names", icon: <TypeIcon /> },
  { id: "bg", name: "Background", icon: <ImageIcon />, locked: true },
];

export default function StudioShellDemo() {
  const canvas = useCanvasViewport(DESIGN);
  const [layers, setLayers] = useState(INITIAL);
  const [selected, setSelected] = useState<string | null>("title");
  const [title, setTitle] = useState("Semifinal 2");
  const hidden = new Set(layers.filter((l) => l.hidden).map((l) => l.id));
  const toggle = (id: string, key: "hidden" | "locked") =>
    setLayers((all) =>
      all.map((l) => (l.id === id ? { ...l, [key]: !l[key] } : l)),
    );

  return (
    <StudioShell
      className="w-full"
      height="20rem"
      toolbar={
        <StudioToolbar
          tools={[
            {
              id: "select",
              label: "Select",
              shortcut: "V",
              icon: <MousePointer2Icon />,
              active: true,
              onSelect: () => {},
            },
          ]}
          zoom={canvas.percent}
          onZoom={canvas.setPercent}
          saveState="saved"
        />
      }
      layers={
        <LayerList
          layers={layers}
          selectedId={selected}
          onSelect={setSelected}
          onToggleHidden={(id) => toggle(id, "hidden")}
          onToggleLock={(id) => toggle(id, "locked")}
          onReorder={(ids) =>
            setLayers((all) =>
              ids.flatMap((id) => all.filter((l) => l.id === id)),
            )
          }
        />
      }
      canvas={
        <CanvasViewport controller={canvas} label="Match poster">
          <div className="relative size-full bg-slate-900 text-white">
            {hidden.has("bg") ? null : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-950" />
            )}
            {hidden.has("title") ? null : (
              <p className="absolute top-20 left-20 text-9xl font-bold">
                {title}
              </p>
            )}
            {hidden.has("teams") ? null : (
              <p className="absolute top-64 left-20 text-7xl">
                Harbor Foxes vs Iron Owls
              </p>
            )}
          </div>
        </CanvasViewport>
      }
      properties={
        <PropertiesPanel>
          <PropertySection title="Text">
            <div className="grid gap-2 px-3 pb-2">
              <PropertyRow label="Title" htmlFor="shell-title">
                <Input
                  id="shell-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </PropertyRow>
            </div>
          </PropertySection>
        </PropertiesPanel>
      }
    />
  );
}
