"use client";

import {
  type ComponentProps,
  type ComponentType,
  createContext,
  type ReactNode,
  useContext,
} from "react";

import {
  StatusDot,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";

type Orientation = "vertical" | "horizontal";

const OrientationContext = createContext<Orientation>("vertical");

export function Timeline({
  orientation = "vertical",
  children,
  className,
  ...props
}: ComponentProps<"ol"> & { orientation?: Orientation }) {
  const list = (
    <ol
      data-slot="timeline"
      data-orientation={orientation}
      className={cn(
        orientation === "horizontal"
          ? "flex w-max min-w-full flex-row items-start"
          : "relative flex flex-col",
        className,
      )}
      {...props}
    >
      {children}
    </ol>
  );
  return (
    <OrientationContext.Provider value={orientation}>
      {orientation === "horizontal" ? (
        <div className="min-w-0 overflow-x-auto overscroll-x-contain pb-1">
          {list}
        </div>
      ) : (
        list
      )}
    </OrientationContext.Provider>
  );
}

function IconTile({
  icon: Icon,
  tone,
}: {
  icon: ComponentType<{ className?: string }>;
  tone: StatusTone;
}) {
  return (
    <span
      aria-hidden
      data-slot="timeline-icon"
      className={cn(
        "relative z-10 grid size-8 shrink-0 place-items-center rounded-md border border-edge bg-[color-mix(in_oklab,var(--tone)_14%,var(--surface))] text-[color:color-mix(in_oklab,var(--tone)_80%,var(--foreground))]",
        TONE_VAR[tone],
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}

export function TimelineItem({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: StatusTone;
  /** Shows the icon on a toned tile instead of the dot. */
  icon?: ComponentType<{ className?: string }>;
  children: ReactNode;
  className?: string;
}) {
  const orientation = useContext(OrientationContext);
  if (orientation === "horizontal") {
    return (
      <li
        data-slot="timeline-item"
        className={cn(
          "relative flex w-32 shrink-0 flex-col items-center gap-1.5 px-1 text-center",
          "[&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:top-4 [&:not(:last-child)]:before:left-1/2 [&:not(:last-child)]:before:h-px [&:not(:last-child)]:before:w-full [&:not(:last-child)]:before:bg-edge",
          className,
        )}
      >
        {icon ? (
          <IconTile icon={icon} tone={tone} />
        ) : (
          <span className="relative z-10 grid size-8 place-items-center">
            <StatusDot tone={tone} size="md" />
          </span>
        )}
        <div className="grid min-w-0 justify-items-center gap-0.5">
          {children}
        </div>
      </li>
    );
  }
  return (
    <li
      data-slot="timeline-item"
      className={cn(
        "relative flex min-w-0 gap-3 pb-4 last:pb-0 [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:top-2.5 [&:not(:last-child)]:before:-bottom-2.5 [&:not(:last-child)]:before:left-4 [&:not(:last-child)]:before:w-px [&:not(:last-child)]:before:bg-edge",
        className,
      )}
    >
      {icon ? (
        <IconTile icon={icon} tone={tone} />
      ) : (
        <span className="relative z-10 grid h-5 w-8 shrink-0 place-items-center">
          <StatusDot tone={tone} size="md" />
        </span>
      )}
      <div className="grid min-w-0 flex-1 gap-0.5">{children}</div>
    </li>
  );
}
