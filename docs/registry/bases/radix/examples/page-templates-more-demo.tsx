"use client";

import { useState } from "react";

import { OperationsQueuePage } from "@/registry/bases/radix/components/page-templates-more";
import { cn } from "@/registry/bases/radix/lib/utils";

const items = [
  { id: "r1", title: "Orbit Gaming", note: "Roster needs review" },
  { id: "r2", title: "Bravo United", note: "Payment pending" },
  { id: "r3", title: "Echo Rising", note: "Logo missing" },
];

export default function PageTemplatesMoreDemo() {
  const [selected, setSelected] = useState<string | null>("r1");
  const item = items.find((i) => i.id === selected);

  return (
    <div className="w-full max-w-2xl rounded-lg border border-edge bg-background p-5">
      <OperationsQueuePage
        title="Review queue"
        description="Registrations waiting for a decision."
        hasSelection={selected !== null}
        onBack={() => setSelected(null)}
        listLabel="Registrations"
        detailLabel="Selected registration"
        paneHeight="h-56"
        emptyDetail={
          <p className="p-6 text-sm text-muted-foreground">
            Pick a registration to review it.
          </p>
        }
        list={
          <ul className="divide-y divide-edge text-sm">
            {items.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => setSelected(i.id)}
                  className={cn(
                    "w-full px-3 py-2 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                    selected === i.id && "bg-muted",
                  )}
                >
                  {i.title}
                </button>
              </li>
            ))}
          </ul>
        }
        detail={
          <div className="grid gap-1 p-4">
            <h2 className="text-base font-semibold">{item?.title}</h2>
            <p className="text-sm text-muted-foreground">{item?.note}</p>
          </div>
        }
      />
    </div>
  );
}
