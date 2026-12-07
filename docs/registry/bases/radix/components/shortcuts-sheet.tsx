"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/radix/ui/dialog";
import { Kbd, KbdGroup } from "@/registry/bases/radix/ui/kbd";

export type ShortcutItem = {
  /** Keys that do the same thing, shown side by side ("↑", "K"). */
  keys: readonly string[];
  /** What the keys do, in plain words. */
  label: string;
};

export type ShortcutGroup = {
  title: string;
  items: readonly ShortcutItem[];
};

export function ShortcutsSheet(props: {
  open: boolean;
  onOpenChange(open: boolean): void;
  groups: readonly ShortcutGroup[];
  title?: string;
  description?: string;
}) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{props.title ?? "Keyboard shortcuts"}</DialogTitle>
          <DialogDescription>
            {props.description ??
              "Keys work while focus is not in a field. Esc closes this."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          {props.groups.map((group) => (
            <section key={group.title} className="grid gap-1.5">
              <h3 className="text-xs font-semibold text-muted-foreground">
                {group.title}
              </h3>
              <dl className="grid gap-1">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <dt>{item.label}</dt>
                    <dd>
                      <KbdGroup>
                        {item.keys.map((k) => (
                          <Kbd key={k}>{k}</Kbd>
                        ))}
                      </KbdGroup>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
