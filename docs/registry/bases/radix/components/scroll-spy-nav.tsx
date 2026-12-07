"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  flattenLevels,
  nextActiveOnJump,
  pickActive,
  resolveHash,
  type ScrollSpyItem,
  shouldUpdateHash,
  STATUS_TEXT,
  visibleItems,
} from "@/registry/bases/radix/components/scroll-spy-nav-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";

export type { ScrollSpyItem } from "@/registry/bases/radix/components/scroll-spy-nav-logic";

const LOCK_MS = 600;

const STATUS_DOT = {
  error: "bg-[color:var(--danger)]",
  warning: "bg-[color:var(--warning)]",
  done: "bg-[color:var(--success)]",
} as const;

export type ScrollSpyNavProps = {
  items: readonly ScrollSpyItem[];
  /** Controlled active section; the nav tracks scrolling itself when omitted. */
  activeId?: string;
  onActiveChange?: (id: string) => void;
  /** Scroll container to watch; the window when omitted. */
  scrollRoot?: RefObject<HTMLElement | null>;
  /** Height in px of any sticky header the sections scroll under. */
  offset?: number;
  /** Writes the active section to the URL hash on jumps. */
  updateHash?: boolean;
  /** Runs before a jump, e.g. to open a collapsed section. */
  onNavigate?: (id: string) => void;
  /** Names the nav landmark and the select. */
  label?: string;
  sticky?: boolean;
  className?: string;
};

function targetTop(el: HTMLElement, root: HTMLElement | null): number {
  const rect = el.getBoundingClientRect();
  return root ? rect.top - root.getBoundingClientRect().top : rect.top;
}

export function ScrollSpyNav({
  items,
  activeId,
  onActiveChange,
  scrollRoot,
  offset = 0,
  updateHash = true,
  onNavigate,
  label = "On this page",
  sticky = true,
  className,
}: ScrollSpyNavProps) {
  const list = flattenLevels(visibleItems(items));
  const key = list.map((i) => i.id).join("|");
  const [inner, setInner] = useState<string | null>(null);
  const [missing, setMissing] = useState<ReadonlySet<string>>(new Set());
  const lock = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onChange = useRef(onActiveChange);
  useEffect(() => {
    onChange.current = onActiveChange;
  });

  const active = activeId ?? inner ?? list[0]?.id ?? "";

  const reported = useRef<string | null>(null);
  const setActive = useCallback((id: string | null) => {
    if (!id || id === reported.current) return;
    reported.current = id;
    setInner(id);
    onChange.current?.(id);
  }, []);

  useEffect(() => {
    const ids = key ? key.split("|") : [];
    const found = ids.filter((id) => document.getElementById(id));
    setMissing(new Set(ids.filter((id) => !found.includes(id))));
    if (found.length === 0) return;
    const root = scrollRoot?.current ?? null;
    const scroller: HTMLElement | Window = root ?? window;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const rects = found.flatMap((id) => {
        const el = document.getElementById(id);
        if (!el) return [];
        const top = targetTop(el, root);
        return [{ id, top, bottom: top + el.getBoundingClientRect().height }];
      });
      const atEnd = root
        ? root.scrollTop + root.clientHeight >= root.scrollHeight - 2
        : window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2;
      const scrolled = root ? root.scrollTop > 0 : window.scrollY > 0;
      const picked = pickActive(rects, offset, atEnd && scrolled);
      setActive(nextActiveOnJump(picked, lock.current));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    scroller.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      scroller.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key, offset, scrollRoot, setActive]);

  useEffect(() => {
    const id = resolveHash(window.location.hash, key ? key.split("|") : []);
    if (id) setActive(id);
  }, [key, setActive]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const jump = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      onNavigate?.(id);
      const root = scrollRoot?.current ?? null;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const delta = targetTop(el, root) - offset;
      const behavior = reduce ? "auto" : "smooth";
      if (root) root.scrollBy({ top: delta, behavior });
      else window.scrollBy({ top: delta, behavior });
      if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
      el.focus({ preventScroll: true });
      lock.current = id;
      setActive(id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        lock.current = null;
        (root ?? window).dispatchEvent(new Event("scroll"));
      }, LOCK_MS);
      if (updateHash && shouldUpdateHash(window.location.hash, id))
        window.history.replaceState(null, "", `#${id}`);
    },
    [offset, onNavigate, scrollRoot, setActive, updateHash],
  );

  if (list.length < 2) return null;

  return (
    <div
      data-slot="scroll-spy-nav"
      className={cn(sticky && "sticky z-20 xl:self-start", className)}
      style={sticky ? { top: offset } : undefined}
    >
      <div className="border-b border-edge bg-background py-2 xl:hidden">
        <Select value={active} onValueChange={jump}>
          <SelectTrigger aria-label={label} size="sm" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent size="sm">
            {list.map((item) => (
              <SelectItem
                key={item.id}
                value={item.id}
                disabled={missing.has(item.id)}
                className={item.level === 2 ? "pl-5" : undefined}
              >
                {item.label}
                {item.status && item.status !== "done"
                  ? ` (${STATUS_TEXT[item.status]})`
                  : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <nav aria-label={label} className="hidden xl:block">
        <ul className="grid border-l border-edge">
          {list.map((item) => {
            const current = item.id === active;
            const disabled = missing.has(item.id);
            const body = (
              <>
                <span className="min-w-0 truncate">{item.label}</span>
                {item.status ? (
                  <>
                    <span
                      aria-hidden
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        STATUS_DOT[item.status],
                      )}
                    />
                    <span className="sr-only">
                      ({STATUS_TEXT[item.status]})
                    </span>
                  </>
                ) : null}
              </>
            );
            const classes = cn(
              "relative -ml-px flex min-h-8 items-center justify-between gap-2 border-l-2 py-1 pr-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.level === 2 ? "pl-6" : "pl-3",
              current
                ? "border-foreground font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            );
            return (
              <li key={item.id}>
                {disabled ? (
                  <span
                    aria-disabled="true"
                    className={cn(classes, "opacity-50")}
                  >
                    {body}
                  </span>
                ) : (
                  <a
                    href={`#${item.id}`}
                    aria-current={current ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      jump(item.id);
                    }}
                    className={classes}
                  >
                    {body}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
