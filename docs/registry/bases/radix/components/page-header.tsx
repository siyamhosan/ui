"use client";

import { ArrowLeftIcon, EllipsisIcon } from "lucide-react";
import {
  type ComponentType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { ActionMenu } from "@/registry/bases/radix/components/action-menu";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import { ItemPager } from "@/registry/bases/radix/components/item-pager";
import {
  metaLine,
  pagerAnnouncement,
  splitActions,
  truncateDescription,
} from "@/registry/bases/radix/components/page-header-logic";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { useIsMobile } from "@/registry/bases/radix/hooks/use-mobile";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

const DESCRIPTION_MAX = 160;

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type HeaderAction = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  onSelect?: () => void;
  href?: string;
  /** `true` turns it off; a string turns it off and says why. */
  disabled?: boolean | string;
  destructive?: boolean;
  hidden?: boolean;
};

export type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Slot above the title, such as a breadcrumb trail. */
  eyebrow?: ReactNode;
  /** Shortcut for a back link above the title. */
  back?: { href: string; label: string };
  /** Badges next to the title. */
  status?: ReactNode;
  /** Parts of the dot-separated line under the title; falsy parts are dropped. */
  meta?: readonly ReactNode[];
  /** Always visible, even on phones. */
  primary?: HeaderAction;
  /** Inline from `md` up, in the overflow menu on phones. */
  actions?: readonly HeaderAction[];
  /** How many actions stay inline from `md` up. */
  overflowAfter?: number;
  /** Prev/next through a list of records. */
  pager?: {
    index: number;
    total: number;
    onPrev: () => void;
    onNext: () => void;
    /** Singular noun for the buttons and the announcement, e.g. "order". */
    label?: string;
  };
  /** Shows the primary action in a bottom bar below `lg`; pass an action to use a different one. */
  stickyAction?: boolean | HeaderAction;
  /** Skeleton title and disabled actions. */
  loading?: boolean;
  /** Moves focus to the title on mount, for route changes. */
  focusOnMount?: boolean;
  as?: "h1" | "h2";
  /** Custom content after the actions. */
  trailing?: ReactNode;
  className?: string;
};

export function ReadOnlyBadge({ label = "View only" }: { label?: string }) {
  return <StatusBadge tone="neutral" label={label} dot={false} />;
}

function ActionButton({
  action,
  variant,
  loading,
  className,
}: {
  action: HeaderAction;
  variant: "default" | "outline";
  loading?: boolean;
  className?: string;
}) {
  const Icon = action.icon;
  const reason =
    typeof action.disabled === "string" ? action.disabled : undefined;
  const content = (
    <>
      {Icon ? <Icon aria-hidden /> : null}
      {action.label}
    </>
  );
  if (action.href && !action.disabled && !loading) {
    return (
      <Button asChild variant={variant} className={className}>
        <a href={action.href}>{content}</a>
      </Button>
    );
  }
  return (
    <ReasonButton
      type="button"
      variant={variant}
      reason={reason}
      disabled={loading || action.disabled === true}
      onClick={action.onSelect}
      className={className}
    >
      {content}
    </ReasonButton>
  );
}

function toMenuItem(a: HeaderAction) {
  return {
    id: a.id,
    label: a.label,
    icon: a.icon,
    onSelect: a.onSelect,
    href: a.href,
    destructive: a.destructive,
    disabledReason: a.disabled
      ? typeof a.disabled === "string"
        ? a.disabled
        : "Unavailable"
      : undefined,
  };
}

export function PageHeader({
  title,
  description,
  eyebrow,
  back,
  status,
  meta,
  primary,
  actions = [],
  overflowAfter = 2,
  pager,
  stickyAction,
  loading,
  focusOnMount,
  as: Heading = "h1",
  trailing,
  className,
}: PageHeaderProps) {
  const isPhone = useIsMobile();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  const visiblePrimary = primary && !primary.hidden ? primary : undefined;
  const sticky =
    stickyAction === true
      ? visiblePrimary
      : stickyAction
        ? stickyAction.hidden
          ? undefined
          : stickyAction
        : undefined;
  const { inline, overflow } = splitActions(actions, {
    isPhone,
    overflowAfter,
  });
  const metaParts = metaLine(meta ?? []);
  const long =
    typeof description === "string" && description.length > DESCRIPTION_MAX;
  const shownDescription =
    long && !expanded
      ? `${truncateDescription(description, DESCRIPTION_MAX)}…`
      : description;

  return (
    <header
      data-slot="page-header"
      className={cn("grid min-w-0 gap-2", className)}
    >
      {eyebrow ? <div data-slot="page-header-eyebrow">{eyebrow}</div> : null}
      {back ? (
        <a
          href={back.href}
          data-slot="page-header-back"
          className="inline-flex min-h-8 w-fit items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeftIcon aria-hidden className="size-4" />
          {back.label}
        </a>
      ) : null}
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div
          data-slot="page-header-title-block"
          className="grid min-w-[14rem] flex-1 gap-1.5"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
            {loading ? (
              <Skeleton
                role="status"
                aria-label="Loading title"
                className="h-8 w-56 max-w-full"
              />
            ) : (
              <Heading
                ref={headingRef}
                tabIndex={-1}
                data-slot="page-header-title"
                className="min-w-0 text-2xl leading-8 font-semibold tracking-tight text-balance break-words outline-none"
              >
                {title}
              </Heading>
            )}
            {status ? (
              <div
                data-slot="page-header-status"
                className="flex flex-wrap items-center gap-1.5"
              >
                {status}
              </div>
            ) : null}
          </div>
          {description ? (
            <p
              data-slot="page-header-description"
              className="max-w-[65ch] text-sm text-muted-foreground"
            >
              {shownDescription}
              {long ? (
                <>
                  {" "}
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((v) => !v)}
                    className="rounded-xs font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {expanded ? "Show less" : "Show more"}
                  </button>
                </>
              ) : null}
            </p>
          ) : null}
          {metaParts.length ? (
            <ul
              data-slot="page-header-meta"
              className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground"
            >
              {metaParts.map((part, i) => (
                <li key={i} className="flex items-center gap-2">
                  {i > 0 ? <span aria-hidden>·</span> : null}
                  {part}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div
          data-slot="page-header-actions"
          className="flex flex-wrap items-center gap-2"
        >
          {inline.map((a) => (
            <ActionButton
              key={a.id}
              action={a}
              variant="outline"
              loading={loading}
            />
          ))}
          {overflow.length ? (
            <ActionMenu
              label="More actions"
              groups={[overflow.map(toMenuItem)]}
              trigger={
                <Button
                  type="button"
                  variant="outline"
                  size={isPhone ? "default" : "icon"}
                  aria-label="More actions"
                  disabled={loading}
                >
                  <EllipsisIcon aria-hidden />
                  {isPhone ? "More" : null}
                </Button>
              }
            />
          ) : null}
          {visiblePrimary ? (
            <ActionButton
              action={visiblePrimary}
              variant="default"
              loading={loading}
              className={cn(sticky === visiblePrimary && "max-lg:hidden")}
            />
          ) : null}
          {pager ? (
            <>
              <ItemPager
                index={pager.index}
                total={pager.total}
                onPrev={pager.onPrev}
                onNext={pager.onNext}
                label={pager.label}
              />
              <span aria-live="polite" className="sr-only">
                {pagerAnnouncement(
                  pager.index,
                  pager.total,
                  capitalize(pager.label ?? "item"),
                )}
              </span>
            </>
          ) : null}
          {trailing}
        </div>
      </div>
      {sticky ? (
        <>
          <div aria-hidden className="h-16 lg:hidden" />
          <div
            role="region"
            aria-label="Page actions"
            data-slot="page-header-sticky"
            className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-edge bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
          >
            <ActionButton
              action={sticky}
              variant="default"
              loading={loading}
              className="h-11 flex-1"
            />
          </div>
        </>
      ) : null}
    </header>
  );
}
