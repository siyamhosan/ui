import type { ReactNode } from "react";

import { AlertCircle } from "lucide-react";

import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/bases/radix/ui/alert";

export function AdminPageHeader(props: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 flex-[1_1_16rem] flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight text-balance break-words">
          {props.title}
        </h1>
        {props.description ? (
          <p className="min-w-0 flex-[1_1_20rem] text-sm text-pretty text-muted-foreground">
            {props.description}
          </p>
        ) : null}
      </div>
      {props.actions ? (
        <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">
          {props.actions}
        </div>
      ) : null}
    </div>
  );
}

export function AdminPageToolbar(props: { children: ReactNode }) {
  return <div className="flex flex-wrap items-end gap-3">{props.children}</div>;
}

export function AdminPageSection(props: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w-full rounded-xl border bg-card p-4 text-card-foreground">
      <div className="flex flex-col gap-4">
        {props.title || props.actions ? (
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1">
              {props.title ? (
                <h2 className="text-lg font-semibold text-pretty">
                  {props.title}
                </h2>
              ) : null}
              {props.description ? (
                <p className="text-sm text-muted-foreground">
                  {props.description}
                </p>
              ) : null}
            </div>
            {props.actions ? (
              <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">
                {props.actions}
              </div>
            ) : null}
          </div>
        ) : null}
        {props.children}
      </div>
    </section>
  );
}

export function AdminSettingsGroup(props: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-pretty">{props.title}</h2>
        <p className="text-sm text-muted-foreground">{props.description}</p>
      </div>
      {props.children}
    </div>
  );
}

export function AdminRequestBanner(props: {
  error: string | null;
  title?: string;
}) {
  if (!props.error) {
    return null;
  }
  return (
    <Alert variant="destructive" aria-live="polite">
      <AlertCircle />
      <AlertTitle>{props.title ?? "Request Failed"}</AlertTitle>
      <AlertDescription>{props.error}</AlertDescription>
    </Alert>
  );
}

export function AdminPage(props: { children: ReactNode; gap?: 6 | 8 }) {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col",
        props.gap === 8 ? "gap-8" : "gap-6",
      )}
    >
      {props.children}
    </div>
  );
}
