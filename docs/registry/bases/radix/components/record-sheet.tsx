"use client";

import type { ReactNode } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/registry/bases/radix/ui/sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/bases/radix/ui/tabs";

export type RecordSheetTab = {
  value: string;
  label: string;
  /** A count after the label, e.g. how many Bids. */
  count?: number;
  content: ReactNode;
};

const WIDTH = {
  md: "sm:max-w-md",
  lg: "sm:max-w-xl",
  xl: "sm:max-w-2xl",
} as const;

// The open record is kept in React state, never in the URL.
export function RecordSheet(props: {
  open: boolean;
  onClose(): void;
  title: ReactNode;
  description?: ReactNode;
  /** An avatar or image beside the title. */
  leading?: ReactNode;
  /** StatusBadges under the title. */
  status?: ReactNode;
  /** Header actions (an ActionMenu), left of the close button. */
  actions?: ReactNode;
  /** Key numbers above the tabs (a StatStrip). */
  summary?: ReactNode;
  tabs?: readonly RecordSheetTab[];
  /** Open tab (controlled); defaults to the first. */
  tab?: string;
  onTabChange?(tab: string): void;
  /** The body when there are no tabs, or the loading/error state while it loads. */
  children?: ReactNode;
  footer?: ReactNode;
  width?: keyof typeof WIDTH;
}) {
  // Tabs win whenever there are some. While the record loads or fails a caller
  // passes no tabs, and `children` (its ViewState) is the body instead.
  const body =
    props.tabs && props.tabs.length > 0 ? (
      <Tabs
        value={props.tab}
        defaultValue={props.tab ? undefined : props.tabs[0]?.value}
        onValueChange={props.onTabChange}
        className="flex min-h-0 flex-1 flex-col gap-0"
      >
        <div className="border-b border-edge px-4 pt-3 pb-3">
          <TabsList className="max-w-full overflow-x-auto">
            {props.tabs.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
                {t.count !== undefined ? (
                  <span className="text-muted-foreground tabular-nums">
                    {t.count}
                  </span>
                ) : null}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {props.tabs.map((t) => (
          <TabsContent
            key={t.value}
            value={t.value}
            className="grid min-h-0 flex-1 content-start gap-6 overflow-y-auto p-4"
          >
            {t.content}
          </TabsContent>
        ))}
      </Tabs>
    ) : (
      <div className="grid min-h-0 flex-1 content-start gap-6 overflow-y-auto p-4">
        {props.children}
      </div>
    );
  return (
    <Sheet
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <SheetContent
        data-slot="record-sheet"
        className={cn("w-full gap-0", WIDTH[props.width ?? "lg"])}
      >
        <SheetHeader className="gap-3 border-b border-edge p-4 pr-12 pb-3">
          <div className="flex min-w-0 items-start gap-3">
            {props.leading ? (
              <div className="shrink-0">{props.leading}</div>
            ) : null}
            <div className="grid min-w-0 flex-1 gap-1">
              <SheetTitle className="truncate text-lg">
                {props.title}
              </SheetTitle>
              {props.description ? (
                <SheetDescription>{props.description}</SheetDescription>
              ) : null}
              {props.status ? (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {props.status}
                </div>
              ) : null}
            </div>
            {props.actions ? (
              <div className="flex shrink-0 items-center gap-1">
                {props.actions}
              </div>
            ) : null}
          </div>
        </SheetHeader>
        {props.summary ? (
          <div className="border-b border-edge px-4 py-3">{props.summary}</div>
        ) : null}
        {body}
        {props.footer ? (
          <SheetFooter className="flex-row flex-wrap justify-end gap-2 border-t border-edge bg-surface-sunken p-3">
            {props.footer}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export function RecordSheetSection(props: {
  title: string;
  count?: number;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("grid min-w-0 gap-2", props.className)}>
      <div className="flex min-h-7 items-center gap-2">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {props.title}
          {props.count !== undefined ? (
            <span className="ml-1.5 tabular-nums">{props.count}</span>
          ) : null}
        </h3>
        <span aria-hidden className="h-px flex-1 bg-edge" />
        {props.action}
      </div>
      {props.children}
    </section>
  );
}
