"use client";

import { PanelRightIcon } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import {
  AdminPage,
  AdminPageHeader,
} from "@/registry/bases/radix/components/admin-page";
import { RailLayout } from "@/registry/bases/radix/components/rail-layout";
import { SplitPane } from "@/registry/bases/radix/components/split-pane";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

type Heading = {
  title: string;
  description?: string;
  /** Buttons at the top right of the header. */
  actions?: ReactNode;
};

export function OperationsQueuePage({
  title,
  description,
  actions,
  summary,
  tabs,
  list,
  detail,
  hasSelection,
  onBack,
  emptyDetail,
  listLabel = "List",
  detailLabel = "Selected item",
  paneHeight,
  className,
}: Heading & {
  /** Counts or SLA tiles above the tabs. */
  summary?: ReactNode;
  tabs?: ReactNode;
  list: ReactNode;
  detail: ReactNode;
  hasSelection: boolean;
  /** Mobile Back button: clear the selection here. */
  onBack: () => void;
  /** Shown in the detail pane when nothing is selected. */
  emptyDetail?: ReactNode;
  listLabel?: string;
  detailLabel?: string;
  /** Tailwind height class for the split; defaults to SplitPane's. */
  paneHeight?: string;
  className?: string;
}) {
  return (
    <div data-slot="operations-queue-page" className={className}>
      <AdminPage>
        <AdminPageHeader
          title={title}
          description={description}
          actions={actions}
        />
        {summary}
        {tabs}
        <SplitPane
          master={list}
          detail={detail}
          hasSelection={hasSelection}
          onBack={onBack}
          empty={emptyDetail}
          masterLabel={listLabel}
          detailLabel={detailLabel}
          heightClassName={paneHeight}
        />
      </AdminPage>
    </div>
  );
}

export function DomainDetailPage({
  header,
  banner,
  verification,
  records,
  rail,
  railLabel = "Properties",
  danger,
  children,
  className,
}: {
  header: ReactNode;
  banner?: ReactNode;
  verification: ReactNode;
  /** DNS records not already shown inside the verification panel. */
  records?: ReactNode;
  rail?: ReactNode;
  railLabel?: string;
  /** DangerZone. Rendered after every other section. */
  danger?: ReactNode;
  /** Settings sections. */
  children?: ReactNode;
  className?: string;
}) {
  const body = (
    <>
      {verification}
      {records}
      {children}
      {danger}
    </>
  );
  return (
    <div data-slot="domain-detail-page" className={className}>
      <AdminPage>
        {header}
        {banner}
        {rail ? (
          <RailLayout rail={rail} railLabel={railLabel}>
            {body}
          </RailLayout>
        ) : (
          body
        )}
      </AdminPage>
    </div>
  );
}

export function StudioPage({
  toolbar,
  canvas,
  strip,
  panel,
  panelLabel = "Properties",
  canvasLabel = "Canvas",
  stripLabel = "Timeline",
  defaultPanelOpen = false,
  canvasHeight = "h-[24rem]",
  className,
}: {
  toolbar: ReactNode;
  canvas: ReactNode;
  strip?: ReactNode;
  panel?: ReactNode;
  /** Accessible name of the panel and text of the toggle button. */
  panelLabel?: string;
  canvasLabel?: string;
  stripLabel?: string;
  /** Below lg: whether the panel starts open. */
  defaultPanelOpen?: boolean;
  /** Tailwind height class of the canvas area. */
  canvasHeight?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultPanelOpen);
  const panelId = useId();
  return (
    <div
      data-slot="studio-page"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {toolbar}
      <div
        className={cn(
          "grid min-w-0 gap-3",
          Boolean(panel) && "lg:grid-cols-[minmax(0,1fr)_18rem]",
        )}
      >
        <div className="flex min-w-0 flex-col gap-3">
          <section
            aria-label={canvasLabel}
            data-slot="studio-canvas"
            className={cn(
              "min-w-0 overflow-auto rounded-xl border border-edge bg-muted/40",
              canvasHeight,
            )}
          >
            {canvas}
          </section>
          {strip ? (
            <section
              aria-label={stripLabel}
              data-slot="studio-strip"
              className="min-w-0 overflow-x-auto rounded-xl border border-edge bg-surface shadow-[var(--depth-md)]"
            >
              {strip}
            </section>
          ) : null}
        </div>
        {panel ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
              className="w-fit lg:hidden"
            >
              <PanelRightIcon aria-hidden />
              {panelLabel}
            </Button>
            <aside
              id={panelId}
              aria-label={panelLabel}
              data-slot="studio-panel"
              className={cn(
                "min-w-0 overflow-y-auto rounded-xl border border-edge bg-surface p-4 shadow-[var(--depth-md)] lg:block",
                open ? "block" : "hidden",
              )}
            >
              {panel}
            </aside>
          </>
        ) : null}
      </div>
    </div>
  );
}
