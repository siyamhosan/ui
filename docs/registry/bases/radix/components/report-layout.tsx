"use client";

import { PrinterIcon } from "lucide-react";
import {
  Children,
  createContext,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
} from "react";

import { AccessGate } from "@/registry/bases/radix/components/access-gate";
import { useAppShell } from "@/registry/bases/radix/components/app-shell";
import {
  Callout,
  type CalloutTone,
} from "@/registry/bases/radix/components/callout";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  type HeaderAction,
  PageHeader,
  type PageHeaderProps,
} from "@/registry/bases/radix/components/page-header";
import {
  columnClasses,
  formatGenerated,
  pageStyleCss,
  type PaperSize,
  printableState,
  printRules,
  reportAnnouncement,
  type ReportColumns,
  type ReportStateKind,
  type SectionBreak,
  sectionBreakClass,
  SHELL_PRINT_RULES,
} from "@/registry/bases/radix/components/report-layout-logic";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  type ContentWidth,
  PAGE_GAP,
  PAGE_PADDING_X,
  PAGE_PADDING_Y,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type {
  ReportColumns,
  ReportStateKind,
  SectionBreak,
} from "@/registry/bases/radix/components/report-layout-logic";

export type ReportState =
  | { kind: "ready" }
  | { kind: "loading" }
  | {
      kind: "error";
      message?: string;
      onRetry?: () => void;
      retrying?: boolean;
    }
  | {
      kind: "empty";
      title?: string;
      description?: string;
      action?: ReactNode;
    }
  | { kind: "filtered-empty"; onClear: () => void }
  | { kind: "forbidden"; requirement?: string }
  | { kind: "feature-off"; feature?: string }
  | { kind: "not-found"; label: string; backHref: string }
  | { kind: "stale-error"; message?: string; onRetry?: () => void };

export type SectionState = "ready" | "loading" | "error" | "empty";

export type ReportLayoutProps = {
  /** Sheet title and document title. */
  title: string;
  period?: ReactNode;
  /** Name or id of what the report covers. */
  entity?: ReactNode;
  logo?: ReactNode;
  generatedAt?: Date | string | null;
  state?: ReportState;
  /** Screen header options; the layout adds the print and export actions. */
  header?: Omit<PageHeaderProps, "title">;
  /** Replaces `window.print()`. */
  onPrint?: () => void;
  /** Set to false to hide the print button. */
  printable?: boolean;
  exportActions?: readonly HeaderAction[];
  width?: ContentWidth;
  paper?: PaperSize;
  orientation?: "portrait" | "landscape";
  /** `always` starts every section after the first on a new printed page. */
  sectionBreaks?: "auto" | "always";
  skeletonSections?: number;
  /** Keeps the controls strip under the shell header while scrolling. */
  stickyControls?: boolean;
  /** Applies the print look on screen. */
  printPreview?: boolean;
  locale?: string;
  className?: string;
  children?: ReactNode;
};

type Ctx = {
  sectionBreaks: "auto" | "always";
  stickyControls: boolean;
};

const ReportContext = createContext<Ctx>({
  sectionBreaks: "auto",
  stickyControls: false,
});
const IndexContext = createContext(0);

type ControlsProps = {
  /** Printed in place of the controls, such as "Period: Oct 2026". */
  summary?: ReactNode;
  children?: ReactNode;
  className?: string;
};

function Controls({ children, className }: ControlsProps) {
  const { stickyControls } = useContext(ReportContext);
  return (
    <div
      data-report-screen
      data-slot="report-controls"
      style={stickyControls ? { top: stickyTop() } : undefined}
      className={cn(
        "flex flex-wrap items-end gap-3 print:hidden",
        stickyControls && "sticky z-20 bg-background py-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

const BANNER_TONE: Record<"info" | "warning" | "danger", CalloutTone> = {
  info: "info",
  warning: "warning",
  danger: "error",
};

function Banner({
  tone = "info",
  children,
}: {
  tone?: "info" | "warning" | "danger";
  children?: ReactNode;
}) {
  return (
    <div data-report-screen data-slot="report-banner" className="print:hidden">
      <Callout tone={BANNER_TONE[tone]} compact>
        {children}
      </Callout>
    </div>
  );
}

type SectionProps = {
  /** Anchor id; the heading id is `${id}-title`. */
  id: string;
  title: string;
  description?: string;
  columns?: ReportColumns;
  /** `before` starts the section on a new printed page and `avoid` keeps it on one page. */
  break?: SectionBreak;
  state?: SectionState;
  /** Shown when the section failed to load. */
  errorMessage?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  children?: ReactNode;
  className?: string;
};

function Section({
  id,
  title,
  description,
  columns,
  break: sectionBreak,
  state = "ready",
  errorMessage = "Could not load this section.",
  onRetry,
  emptyMessage = "No data for this period.",
  children,
  className,
}: SectionProps) {
  const { sectionBreaks } = useContext(ReportContext);
  const index = useContext(IndexContext);
  return (
    <SectionCard
      id={id}
      title={title}
      description={description}
      headingLevel={2}
      loading={state === "loading"}
      error={state === "error" ? errorMessage : undefined}
      onRetry={onRetry}
      empty={state === "empty" ? emptyMessage : undefined}
      className={cn(
        "shadow-none",
        sectionBreakClass(sectionBreak, sectionBreaks, index),
        className,
      )}
    >
      {state === "ready" ? (
        <div
          data-report-section
          data-break={sectionBreak ?? "auto"}
          className={cn("grid gap-3", columnClasses(columns))}
        >
          {children}
        </div>
      ) : null}
    </SectionCard>
  );
}

function Footnotes({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <footer
      data-slot="report-footnotes"
      className={cn(
        "border-t border-edge px-4 py-3 text-xs text-muted-foreground sm:px-6",
        className,
      )}
    >
      {children}
    </footer>
  );
}

type Parts = {
  controls: ReactElement<ControlsProps>[];
  banners: ReactNode[];
  sections: ReactElement<SectionProps>[];
  body: ReactNode[];
  footnotes: ReactNode[];
};

function partition(children: ReactNode): Parts {
  const parts: Parts = {
    controls: [],
    banners: [],
    sections: [],
    body: [],
    footnotes: [],
  };
  for (const child of Children.toArray(children)) {
    if (isValidElement(child)) {
      if (child.type === Controls) {
        parts.controls.push(child as ReactElement<ControlsProps>);
        continue;
      }
      if (child.type === Banner) {
        parts.banners.push(child);
        continue;
      }
      if (child.type === Footnotes) {
        parts.footnotes.push(child);
        continue;
      }
      if (child.type === Section) {
        const el = child as ReactElement<SectionProps>;
        const index = parts.sections.length;
        parts.sections.push(el);
        parts.body.push(
          <IndexContext.Provider key={el.key ?? `s-${index}`} value={index}>
            {el}
          </IndexContext.Provider>,
        );
        continue;
      }
    }
    parts.body.push(child);
  }
  return parts;
}

function SectionSkeleton({ columns }: { columns: number }) {
  return (
    <div className="grid gap-4 rounded-lg border border-edge p-4 sm:p-6">
      <Skeleton className="h-5 w-40 motion-reduce:animate-none" />
      <div
        className={cn(
          "grid grid-cols-1 gap-3",
          columns >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton
            key={i}
            className="h-20 rounded-lg motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}

function ReportLayoutRoot({
  title,
  period,
  entity,
  logo,
  generatedAt,
  state = { kind: "ready" },
  header,
  onPrint,
  printable = true,
  exportActions = [],
  width = "default",
  paper = "a4",
  orientation = "portrait",
  sectionBreaks = "auto",
  skeletonSections = 3,
  stickyControls = false,
  printPreview = false,
  locale,
  className,
  children,
}: ReportLayoutProps) {
  const { hasShell } = useAppShell();
  const uid = useId();
  const titleId = `${uid}-title`;
  const articleId = `${uid}-report`;
  const gateRef = useRef<HTMLDivElement>(null);
  const kind: ReportStateKind = state.kind;
  const parts = partition(children);
  const generated = formatGenerated(generatedAt, locale);
  const blocked = kind === "forbidden" || kind === "feature-off";
  const canPrint = printable && printableState(kind);

  useEffect(() => {
    if (kind !== "not-found") return;
    const heading = gateRef.current?.querySelector("h1");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [kind]);

  const printAction: HeaderAction | null = printable
    ? {
        id: "report-print",
        label: "Print",
        icon: PrinterIcon,
        onSelect: onPrint ?? (() => window.print()),
        disabled: canPrint ? false : "Nothing to print yet.",
      }
    : null;
  const actions: HeaderAction[] = [
    ...(header?.actions ?? []),
    ...(printAction ? [printAction] : []),
    ...exportActions.map((a) =>
      kind === "ready" || kind === "stale-error" || kind === "empty"
        ? a
        : { ...a, disabled: a.disabled || "Nothing to export yet." },
    ),
  ];

  const css = [
    pageStyleCss({ paper, orientation }),
    `@media print {\n${printRules("[data-report]")}\n${SHELL_PRINT_RULES}\n}`,
    printRules("[data-report][data-print-preview]"),
  ].join("\n");

  const Frame = hasShell ? "div" : "main";
  const sheetHeader = (
    <div
      data-slot="report-sheet-header"
      className="flex flex-wrap items-start justify-between gap-3 border-b border-edge p-4 sm:p-6"
    >
      <div className="grid min-w-0 gap-1">
        <h1
          id={titleId}
          tabIndex={-1}
          data-report-print-only
          className="hidden text-2xl font-semibold tracking-tight outline-none print:block"
        >
          {title}
        </h1>
        {kind === "loading" ? (
          <>
            <Skeleton className="h-4 w-40 motion-reduce:animate-none" />
            <Skeleton className="h-3.5 w-56 motion-reduce:animate-none" />
          </>
        ) : (
          <>
            {entity ? <p className="text-sm font-medium">{entity}</p> : null}
            {period ? (
              <p className="text-sm text-muted-foreground">{period}</p>
            ) : null}
            {generated ? (
              <p
                suppressHydrationWarning
                className="text-xs text-muted-foreground"
              >
                {generated}
              </p>
            ) : null}
          </>
        )}
      </div>
      {logo ? <div className="shrink-0">{logo}</div> : null}
    </div>
  );

  let sheetBody: ReactNode;
  switch (kind) {
    case "loading":
      sheetBody = (
        <div className={cn("grid p-4 sm:p-6", PAGE_GAP)}>
          {Array.from({ length: skeletonSections }, (_, i) => (
            <SectionSkeleton key={i} columns={i % 2 === 0 ? 3 : 4} />
          ))}
        </div>
      );
      break;
    case "error":
      sheetBody = (
        <div className="p-4 sm:p-6">
          <EmptyState
            size="md"
            tone="error"
            headingLevel="h2"
            live
            title="Could not load this report"
            description={state.kind === "error" ? state.message : undefined}
            actions={
              state.kind === "error" && state.onRetry ? (
                <Button
                  type="button"
                  disabled={state.retrying}
                  onClick={state.onRetry}
                >
                  {state.retrying ? "Retrying" : "Retry"}
                </Button>
              ) : undefined
            }
          />
        </div>
      );
      break;
    case "empty":
    case "filtered-empty":
      sheetBody = (
        <div className="p-4 sm:p-6">
          <EmptyState
            size="md"
            headingLevel="h2"
            live
            title={
              state.kind === "empty" && state.title
                ? state.title
                : kind === "empty"
                  ? "No data for this period"
                  : "No data matches these filters"
            }
            description={state.kind === "empty" ? state.description : undefined}
            actions={
              state.kind === "empty" ? (
                state.action
              ) : state.kind === "filtered-empty" ? (
                <Button type="button" variant="outline" onClick={state.onClear}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </div>
      );
      break;
    default:
      sheetBody = (
        <>
          {parts.controls.some((c) => c.props.summary) ? (
            <p
              data-report-print-only
              className="mx-4 mt-4 hidden text-sm sm:mx-6 print:block"
            >
              {parts.controls
                .filter((c) => c.props.summary)
                .map((c, i) => (
                  <span key={i}>
                    {i > 0 ? " \u00b7 " : null}
                    {c.props.summary}
                  </span>
                ))}
            </p>
          ) : null}
          {kind === "stale-error" ? (
            <p
              data-report-print-only
              className="mx-4 mt-4 hidden text-sm sm:mx-6 print:block"
            >
              Data may be out of date.
            </p>
          ) : null}
          <div className={cn("grid p-4 sm:p-6", PAGE_GAP)}>{parts.body}</div>
          {parts.footnotes}
        </>
      );
  }

  const staleBanner =
    state.kind === "stale-error" ? (
      <div data-report-screen className="print:hidden">
        <Callout
          tone="warning"
          compact
          action={
            state.onRetry ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={state.onRetry}
              >
                Retry
              </Button>
            ) : undefined
          }
        >
          {state.message ?? "Could not refresh. Showing earlier data."}
        </Callout>
      </div>
    ) : null;

  return (
    <ReportContext.Provider value={{ sectionBreaks, stickyControls }}>
      <Frame
        id={hasShell ? undefined : "report-main"}
        data-report
        data-print-preview={printPreview ? "" : undefined}
        data-slot="report-layout"
        style={
          {
            paddingBottom: BOTTOM_CLEARANCE,
            "--section-scroll-offset": stickyTop(
              stickyControls ? "5rem" : "1rem",
            ),
          } as CSSProperties
        }
        className={cn(
          "mx-auto grid w-full min-w-0",
          PAGE_GAP,
          CONTENT_WIDTH[width],
          !hasShell && [PAGE_PADDING_X, PAGE_PADDING_Y],
          className,
        )}
      >
        <style>{css}</style>
        {hasShell ? null : (
          <a
            href={`#${articleId}`}
            data-report-screen
            className="sr-only focus:not-sr-only focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring print:hidden"
          >
            Skip to report
          </a>
        )}
        <div role="status" className="sr-only">
          {reportAnnouncement(kind, "report", parts.sections.length)}
        </div>
        {blocked ? (
          <AccessGate
            allowed={false}
            mode="panel"
            reason={kind === "feature-off" ? "feature-off" : "no-permission"}
            requirement={
              state.kind === "forbidden"
                ? state.requirement
                : state.kind === "feature-off"
                  ? state.feature
                  : undefined
            }
          >
            {null}
          </AccessGate>
        ) : kind === "not-found" && state.kind === "not-found" ? (
          <div ref={gateRef} data-report-screen>
            <EmptyState
              size="md"
              headingLevel="h1"
              title={`${state.label} not found`}
              description="It may have moved or been removed."
              actions={
                <Button asChild variant="outline">
                  <a href={state.backHref}>Go back</a>
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div data-report-screen className="print:hidden">
              <PageHeader
                {...header}
                title={title}
                actions={actions}
                loading={kind === "loading"}
              />
            </div>
            {parts.controls.length ? <>{parts.controls}</> : null}
            {staleBanner}
            {parts.banners}
            {parts.sections.length >= 4 && kind === "ready" ? (
              <nav
                data-report-screen
                aria-label="Skip to section"
                className="text-sm print:hidden"
              >
                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                  {parts.sections.map((s) => (
                    <li key={s.props.id}>
                      <a
                        href={`#${s.props.id}`}
                        className="rounded-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {s.props.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <article
              id={articleId}
              aria-labelledby={titleId}
              tabIndex={-1}
              aria-busy={kind === "loading" || undefined}
              data-report-sheet
              data-slot="report-sheet"
              className="min-w-0 overflow-clip rounded-lg border border-edge bg-card text-card-foreground shadow-[var(--depth-sm)] outline-none max-sm:rounded-none max-sm:border-x-0"
            >
              {sheetHeader}
              {sheetBody}
            </article>
          </>
        )}
      </Frame>
    </ReportContext.Provider>
  );
}

export const ReportLayout = Object.assign(ReportLayoutRoot, {
  Controls,
  Banner,
  Section,
  Footnotes,
});
