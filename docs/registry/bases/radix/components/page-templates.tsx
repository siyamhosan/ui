"use client";

import type { ReactNode } from "react";

import {
  AdminPage,
  AdminPageHeader,
  AdminPageToolbar,
} from "@/registry/bases/radix/components/admin-page";
import { RailLayout } from "@/registry/bases/radix/components/rail-layout";

type Heading = {
  title: string;
  description?: string;
  /** Buttons at the top right of the header. */
  actions?: ReactNode;
};

export function DashboardPage({
  title,
  description,
  actions,
  toolbar,
  alerts,
  kpis,
  side,
  sideLabel = "Activity",
  children,
  className,
}: Heading & {
  toolbar?: ReactNode;
  alerts?: ReactNode;
  kpis?: ReactNode;
  side?: ReactNode;
  sideLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="dashboard-page" className={className}>
      <AdminPage>
        <AdminPageHeader
          title={title}
          description={description}
          actions={actions}
        />
        {toolbar ? <AdminPageToolbar>{toolbar}</AdminPageToolbar> : null}
        {alerts}
        {kpis}
        {side ? (
          <RailLayout rail={side} railLabel={sideLabel}>
            {children}
          </RailLayout>
        ) : (
          children
        )}
      </AdminPage>
    </div>
  );
}

export function ListPage({
  title,
  description,
  actions,
  tabs,
  filters,
  bulk,
  footer,
  children,
  className,
}: Heading & {
  tabs?: ReactNode;
  filters?: ReactNode;
  bulk?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="list-page" className={className}>
      <AdminPage>
        <AdminPageHeader
          title={title}
          description={description}
          actions={actions}
        />
        {tabs || filters ? (
          <div className="flex min-w-0 flex-wrap items-end gap-x-4 gap-y-3">
            {tabs}
            {filters ? (
              <div className="ms-auto flex min-w-0 flex-wrap items-end gap-3">
                {filters}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-3">
          {bulk}
          {children}
          {footer}
        </div>
      </AdminPage>
    </div>
  );
}

export function DetailPage({
  header,
  banner,
  rail,
  railLabel = "Properties",
  children,
  className,
}: {
  header: ReactNode;
  banner?: ReactNode;
  rail?: ReactNode;
  railLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="detail-page" className={className}>
      <AdminPage>
        {header}
        {banner}
        {rail ? (
          <RailLayout rail={rail} railLabel={railLabel}>
            {children}
          </RailLayout>
        ) : (
          children
        )}
      </AdminPage>
    </div>
  );
}

export function SettingsPage({
  title,
  description,
  actions,
  nav,
  navLabel = "Settings sections",
  saveBar,
  children,
  className,
}: Heading & {
  nav?: ReactNode;
  navLabel?: string;
  /** Sticks to the bottom of the viewport; use for a page-wide Save / Discard. */
  saveBar?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const sections = (
    <div className="flex min-w-0 flex-col gap-6">{children}</div>
  );
  return (
    // `mx-auto` centres a page that caps its width (`max-w-4xl`); uncapped pages fill the shell.
    <div
      data-slot="settings-page"
      className={className ? `mx-auto w-full ${className}` : undefined}
    >
      <AdminPage>
        <AdminPageHeader
          title={title}
          description={description}
          actions={actions}
        />
        {nav ? (
          <RailLayout side="start" rail={nav} railLabel={navLabel}>
            {sections}
          </RailLayout>
        ) : (
          sections
        )}
        {saveBar ? (
          <div className="sticky bottom-0 z-10 -mx-1 rounded-lg border border-edge bg-surface/95 px-4 py-3 shadow-[var(--depth-md)] backdrop-blur">
            {saveBar}
          </div>
        ) : null}
      </AdminPage>
    </div>
  );
}
