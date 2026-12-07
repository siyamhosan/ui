"use client";

import {
  AlertTriangleIcon,
  ChevronDownIcon,
  OctagonAlertIcon,
} from "lucide-react";
import {
  type ElementType,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  errorAnnouncement,
  nextOpenState,
  sectionIds,
  shouldOpen,
} from "@/registry/bases/radix/components/section-card-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

type SectionCardProps = {
  /** Anchor id; the heading id is `${id}-title`. */
  id: string;
  title: ReactNode;
  description?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  /** Shown beside the title, for example "Saved". */
  status?: ReactNode;
  /** Header actions, right aligned on wide screens and below the title on phones. */
  actions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  variant?: "default" | "muted" | "danger";
  /** Header becomes a disclosure button; the body stays mounted while closed. */
  collapsible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Text shown while a collapsible section is closed. */
  summary?: ReactNode;
  /** Open on a matching URL hash. Defaults to true when collapsible. */
  openOnHash?: boolean;
  /** Opens the section when it turns true and announces the error count. */
  hasError?: boolean;
  /** Number of errors for the announcement. */
  errorTotal?: number;
  loading?: boolean;
  error?: ReactNode;
  onRetry?: () => void;
  /** Shown instead of the body when there are no children. */
  empty?: ReactNode;
  /** Disables every control in the body through a fieldset. */
  disabled?: boolean;
  className?: string;
};

/** Sets the URL hash to the section id and fires `hashchange` so a collapsed section opens. */
function openSection(id: string) {
  if (typeof window === "undefined") return;
  window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function SectionCard({
  id,
  title,
  description,
  headingLevel = 2,
  status,
  actions,
  footer,
  children,
  variant = "default",
  collapsible = false,
  open,
  defaultOpen = true,
  onOpenChange,
  summary,
  openOnHash,
  hasError = false,
  errorTotal,
  loading,
  error,
  onRetry,
  empty,
  disabled,
  className,
}: SectionCardProps) {
  const ids = sectionIds(id);
  const Heading = `h${headingLevel}` as ElementType;
  const danger = variant === "danger";
  const hashOpens = openOnHash ?? collapsible;
  const [inner, setInner] = useState(defaultOpen);
  const expanded = !collapsible || (open ?? inner);
  const rootRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLElement>(null);

  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  });
  const setOpen = useCallback((next: boolean) => {
    setInner(next);
    onOpenChangeRef.current?.(next);
  }, []);

  const expandedRef = useRef(expanded);
  useEffect(() => {
    expandedRef.current = expanded;
  });

  useEffect(() => {
    if (!collapsible || !hashOpens) return;
    const check = (focus: boolean) => {
      const root = rootRef.current;
      if (!root) return;
      const descendantIds = Array.from(root.querySelectorAll("[id]")).map(
        (el) => el.id,
      );
      if (!shouldOpen({ hash: window.location.hash, id, descendantIds }))
        return;
      if (!expandedRef.current)
        setOpen(nextOpenState(false, { type: "toggle" }));
      if (focus) {
        titleRef.current?.focus({ preventScroll: true });
        titleRef.current?.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      }
    };
    check(false);
    const onHash = () => check(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [collapsible, hashOpens, id, setOpen]);

  useEffect(() => {
    if (hasError && collapsible && !expandedRef.current)
      setOpen(nextOpenState(false, { type: "error", count: errorTotal ?? 1 }));
  }, [hasError, errorTotal, collapsible, setOpen]);

  const announce = hasError
    ? errorAnnouncement(typeof title === "string" ? title : id, errorTotal ?? 1)
    : "";

  useEffect(() => {
    const body = bodyRef.current;
    if (!body || !collapsible) return;
    const onMatch = () => setOpen(true);
    body.addEventListener("beforematch", onMatch);
    return () => body.removeEventListener("beforematch", onMatch);
  }, [collapsible, setOpen]);

  const titleNode = (
    <Heading
      id={ids.title}
      ref={titleRef}
      tabIndex={-1}
      data-slot="section-card-title"
      className="flex min-w-0 items-center gap-2 text-base font-semibold tracking-tight outline-none"
    >
      {danger ? (
        <AlertTriangleIcon
          aria-hidden
          className="size-4 shrink-0 text-destructive"
        />
      ) : null}
      <span className="min-w-0 text-balance">{title}</span>
      {status ? (
        <span className="shrink-0 text-xs font-normal text-muted-foreground">
          {status}
        </span>
      ) : null}
    </Heading>
  );

  const hasBody =
    children !== undefined && children !== null && children !== false;
  let content: ReactNode;
  if (loading) {
    content = (
      <output aria-busy="true" className="grid gap-3">
        <span className="sr-only">Loading</span>
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-2/3" />
      </output>
    );
  } else if (error) {
    content = (
      <div
        role="alert"
        data-slot="section-card-error"
        className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
      >
        <OctagonAlertIcon
          aria-hidden
          className="size-4 shrink-0 text-destructive"
        />
        <span className="min-w-0 flex-1">{error}</span>
        {onRetry ? (
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
      </div>
    );
  } else if (hasBody) {
    content = children;
  } else if (empty) {
    content = <p className="text-sm text-muted-foreground">{empty}</p>;
  }

  return (
    <section
      ref={rootRef}
      id={ids.section}
      aria-labelledby={ids.title}
      data-slot="section-card"
      data-variant={variant}
      data-state={collapsible ? (expanded ? "open" : "closed") : undefined}
      className={cn(
        "scroll-mt-[var(--section-scroll-offset,1rem)] overflow-hidden rounded-lg border bg-surface shadow-[var(--depth-sm)]",
        danger ? "border-destructive/40" : "border-edge",
        variant === "muted" && "bg-muted/40",
        className,
      )}
    >
      <header
        data-slot="section-card-header"
        className={cn(
          "flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-6",
          danger && "bg-destructive/5",
        )}
      >
        {collapsible ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={ids.content}
            aria-describedby={summary && !expanded ? ids.summary : undefined}
            onClick={() => setOpen(nextOpenState(expanded, { type: "toggle" }))}
            data-slot="section-card-trigger"
            className="group/trigger -m-1 flex min-w-0 flex-1 items-start gap-3 rounded-md p-1 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <span className="grid min-w-0 flex-1 gap-1">
              {titleNode}
              {description ? (
                <span className="text-sm text-muted-foreground">
                  {description}
                </span>
              ) : null}
              {summary && !expanded ? (
                <span
                  id={ids.summary}
                  className="text-sm text-muted-foreground"
                >
                  {summary}
                </span>
              ) : null}
            </span>
            <ChevronDownIcon
              aria-hidden
              className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded/trigger:rotate-180 motion-reduce:transition-none"
            />
          </button>
        ) : (
          <div className="grid min-w-0 flex-1 gap-1">
            {titleNode}
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        )}
        {actions ? (
          <div
            data-slot="section-card-actions"
            className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center [&>*]:max-sm:w-full"
          >
            {actions}
          </div>
        ) : null}
      </header>
      <div
        ref={bodyRef}
        id={ids.content}
        data-slot="section-card-content"
        // @ts-expect-error `until-found` is valid but missing from React's types.
        hidden={expanded ? undefined : "until-found"}
      >
        {content || footer ? (
          <fieldset disabled={disabled} className="m-0 min-w-0 border-0 p-0">
            {content ? (
              <div className="grid gap-4 px-4 pb-4 sm:px-6 sm:pb-6">
                {content}
              </div>
            ) : null}
            {footer ? (
              <footer
                data-slot="section-card-footer"
                className="flex flex-col gap-2 border-t border-edge bg-muted/30 px-4 py-3 sm:flex-row sm:justify-end sm:px-6 [&>*]:max-sm:w-full"
              >
                {footer}
              </footer>
            ) : null}
          </fieldset>
        ) : null}
      </div>
      <div aria-live="polite" role="status" className="sr-only">
        {announce}
      </div>
    </section>
  );
}

export { openSection, SectionCard };
export type { SectionCardProps };
