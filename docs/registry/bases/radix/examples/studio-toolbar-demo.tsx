"use client";

import { HandIcon, MousePointer2Icon, TypeIcon } from "lucide-react";
import { useState } from "react";

import type {
  SaveState,
  StudioZoom,
} from "@/registry/bases/radix/components/studio-logic";

import { StudioToolbar } from "@/registry/bases/radix/components/studio-toolbar";

export default function StudioToolbarDemo() {
  const [tool, setTool] = useState("select");
  const [zoom, setZoom] = useState<StudioZoom>(100);
  const [saveState, setSaveState] = useState<SaveState>("dirty");

  return (
    <StudioToolbar
      className="w-full"
      leading={<span className="text-sm font-medium">Poster</span>}
      tools={[
        {
          id: "select",
          label: "Select",
          shortcut: "V",
          icon: <MousePointer2Icon />,
          active: tool === "select",
          onSelect: () => setTool("select"),
        },
        {
          id: "pan",
          label: "Pan",
          shortcut: "H",
          icon: <HandIcon />,
          active: tool === "pan",
          onSelect: () => setTool("pan"),
        },
        {
          id: "text",
          label: "Add text",
          shortcut: "T",
          icon: <TypeIcon />,
          toggle: false,
          onSelect: () => setSaveState("dirty"),
        },
      ]}
      onUndo={() => {}}
      onRedo={() => {}}
      canUndo
      zoom={zoom}
      onZoom={setZoom}
      onFit={() => setZoom("fit")}
      saveState={saveState}
      onSave={() => setSaveState("saved")}
    />
  );
}
