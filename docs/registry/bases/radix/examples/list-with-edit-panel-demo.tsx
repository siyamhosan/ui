"use client";

import { useState } from "react";

import { ListWithEditPanel } from "@/registry/bases/radix/components/list-with-edit-panel";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { Button } from "@/registry/bases/radix/ui/button";

type Announcement = { id: string; title: string; body: string };

function EditPanel({
  item,
  onSave,
}: {
  item?: Announcement;
  onSave(a: Announcement): void;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [body, setBody] = useState(item?.body ?? "");

  return (
    <form
      className="flex flex-col gap-3 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ id: item?.id ?? `a${Date.now()}`, title, body });
      }}
    >
      <TextField label="Title" value={title} onChange={setTitle} />
      <TextField label="Message" value={body} onChange={setBody} />
      <Button
        type="submit"
        size="sm"
        className="self-start"
        disabled={!title.trim()}
      >
        {item ? "Save changes" : "Publish"}
      </Button>
    </form>
  );
}

export default function ListWithEditPanelDemo() {
  const [items, setItems] = useState<Announcement[]>([
    {
      id: "a1",
      title: "Check-in opens at 12:00",
      body: "Captains confirm on the portal.",
    },
    {
      id: "a2",
      title: "Group B moved to Sunday",
      body: "Slots shift by one hour.",
    },
  ]);
  const [selected, setSelected] = useState<string | null>("a1");
  const [creating, setCreating] = useState(false);

  return (
    <ListWithEditPanel
      label="announcements"
      className="h-[24rem] w-full max-w-3xl"
      list={{
        items,
        getId: (a) => a.id,
        getRow: (a) => ({ title: a.title, subtitle: a.body }),
        searchText: (a) => a.title,
      }}
      selectedId={selected}
      creating={creating}
      onSelect={(id) => {
        setCreating(false);
        setSelected(id);
      }}
      onCreate={() => {
        setSelected(null);
        setCreating(true);
      }}
      onClose={() => {
        setSelected(null);
        setCreating(false);
      }}
      renderPanel={(a) => (
        <EditPanel
          key={a.id}
          item={a}
          onSave={(next) =>
            setItems((l) => l.map((x) => (x.id === next.id ? next : x)))
          }
        />
      )}
      newPanel={
        <EditPanel
          key="new"
          onSave={(next) => {
            setItems((l) => [next, ...l]);
            setCreating(false);
            setSelected(next.id);
          }}
        />
      }
    />
  );
}
