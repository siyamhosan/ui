"use client";

import { BoxIcon, ImageIcon, TypeIcon } from "lucide-react";
import { useState } from "react";

import {
  type Layer,
  LayerList,
} from "@/registry/bases/radix/components/layer-list";

const INITIAL: Layer[] = [
  { id: "title", name: "Quarterfinal title", icon: <TypeIcon /> },
  { id: "vs", name: "Nova vs Iron Wolves", icon: <TypeIcon /> },
  { id: "logo-a", name: "Nova logo", icon: <ImageIcon /> },
  { id: "logo-b", name: "Iron Wolves logo", icon: <ImageIcon /> },
  { id: "panel", name: "Score panel", icon: <BoxIcon />, locked: true },
  { id: "bg", name: "Background", icon: <ImageIcon /> },
];

export default function LayerListDemo() {
  const [layers, setLayers] = useState(INITIAL);
  const [selected, setSelected] = useState<string | null>("title");

  const toggle = (id: string, key: "hidden" | "locked") =>
    setLayers((ls) =>
      ls.map((l) => (l.id === id ? { ...l, [key]: !l[key] } : l)),
    );

  return (
    <div className="w-full max-w-xs rounded-xl border bg-card p-2">
      <LayerList
        layers={layers}
        selectedId={selected}
        onSelect={setSelected}
        draggable
        onToggleHidden={(id) => toggle(id, "hidden")}
        onToggleLock={(id) => toggle(id, "locked")}
        onRename={(id, name) =>
          setLayers((ls) => ls.map((l) => (l.id === id ? { ...l, name } : l)))
        }
        onReorder={(ids) =>
          setLayers((ls) =>
            ids.map((id) => ls.find((l) => l.id === id) as Layer),
          )
        }
      />
    </div>
  );
}
