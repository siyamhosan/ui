"use client";

import { ChevronRightIcon, SearchIcon } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  enabledLeafIds,
  filterTree,
  flattenVisible,
  groupIds,
  matchRange,
  nextFocus,
  nodeState,
  selectLeaves,
  summary,
  toggleNode,
  type TreeRow,
  typeAhead,
} from "@/registry/bases/radix/components/checkbox-tree-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Input } from "@/registry/bases/radix/ui/input";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

type TreeNode = {
  id: string;
  label: ReactNode;
  /** Plain text used by search and type-ahead. Defaults to the label when it is a string. */
  text?: string;
  description?: ReactNode;
  /** A node with `children` is a group, even when the list is empty. */
  children?: TreeNode[];
  disabled?: boolean;
  /** Shown inline and read by screen readers on a disabled node. */
  disabledReason?: ReactNode;
  /** Content at the end of the row, such as an action button. */
  trailing?: ReactNode;
};

type CheckboxTreeProps = {
  nodes: TreeNode[];
  /** Selected leaf ids. */
  value: ReadonlySet<string>;
  onValueChange: (next: Set<string>) => void;
  expanded?: ReadonlySet<string>;
  onExpandedChange?: (next: Set<string>) => void;
  defaultExpanded?: "none" | "all" | string[];
  query?: string;
  onQueryChange?: (query: string) => void;
  searchable?: boolean;
  showCounts?: boolean;
  /** Shows the Select all and Clear buttons. */
  selectAll?: boolean;
  /** Counts disabled leaves in group counts and checked states. */
  countDisabled?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  loading?: boolean;
  emptyText?: (query: string) => ReactNode;
  /** Extra controls in the toolbar, such as filter chips. */
  filters?: ReactNode;
  ariaLabel?: string;
  labelledBy?: string;
  /** Height of the scroll area, in pixels or any CSS length. */
  height?: number | string;
  className?: string;
};

const textOf = (node: TreeNode): TreeNode & { text: string } => ({
  ...node,
  text: node.text ?? (typeof node.label === "string" ? node.label : node.id),
});

function withText(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((n) => ({
    ...textOf(n),
    children: n.children ? withText(n.children) : undefined,
  }));
}

function Highlight({ text, query }: { text: string; query: string }) {
  const range = matchRange(text, query);
  if (!range) return <>{text}</>;
  return (
    <>
      {text.slice(0, range[0])}
      <mark className="rounded-sm bg-warning/25 text-inherit">
        {text.slice(range[0], range[1])}
      </mark>
      {text.slice(range[1])}
    </>
  );
}

function CheckboxTree({
  nodes: rawNodes,
  value,
  onValueChange,
  expanded: expandedProp,
  onExpandedChange,
  defaultExpanded = "none",
  query: queryProp,
  onQueryChange,
  searchable = true,
  showCounts = true,
  selectAll = true,
  countDisabled = false,
  readOnly,
  disabled,
  loading,
  emptyText,
  filters,
  ariaLabel,
  labelledBy,
  height = 360,
  className,
}: CheckboxTreeProps) {
  const id = useId();
  const nodes = useMemo(() => withText(rawNodes), [rawNodes]);

  const [expandedState, setExpandedState] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        defaultExpanded === "all"
          ? groupIds(nodes)
          : defaultExpanded === "none"
            ? []
            : defaultExpanded,
      ),
  );
  const expandedUser = expandedProp ?? expandedState;
  const setExpanded = (next: Set<string>) => {
    if (expandedProp === undefined) setExpandedState(next);
    onExpandedChange?.(next);
  };

  const [queryState, setQueryState] = useState("");
  const query = queryProp ?? queryState;
  const setQuery = (next: string) => {
    if (queryProp === undefined) setQueryState(next);
    onQueryChange?.(next);
  };
  const searching = query.trim() !== "";
  const [searchClosed, setSearchClosed] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [searchFor, setSearchFor] = useState(query);
  if (searchFor !== query) {
    setSearchFor(query);
    setSearchClosed(new Set());
  }

  const filter = useMemo(() => filterTree(nodes, query), [nodes, query]);
  const effective = useMemo(() => {
    if (!searching) return expandedUser;
    const open = new Set(expandedUser);
    for (const gid of filter.autoExpand)
      if (!searchClosed.has(gid)) open.add(gid);
    for (const gid of searchClosed) open.delete(gid);
    return open;
  }, [searching, expandedUser, filter, searchClosed]);

  const rows = useMemo(
    () =>
      flattenVisible(nodes, effective, searching ? filter.visible : undefined),
    [nodes, effective, searching, filter],
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIndex = Math.max(
    0,
    rows.findIndex((r) => r.id === activeId),
  );
  const refs = useRef(new Map<string, HTMLDivElement>());
  const typed = useRef({ text: "", timer: 0 });
  useEffect(() => () => window.clearTimeout(typed.current.timer), []);

  const locked = Boolean(readOnly || disabled);
  const stateOf = (row: TreeRow) =>
    nodeState(row.node, value, { countDisabled });

  const setOpen = (ids: string[], open: boolean) => {
    if (ids.length === 0) return;
    if (searching) {
      const closed = new Set(searchClosed);
      for (const gid of ids) {
        if (open) closed.delete(gid);
        else closed.add(gid);
      }
      setSearchClosed(closed);
    }
    const next = new Set(expandedUser);
    for (const gid of ids) {
      if (open) next.add(gid);
      else next.delete(gid);
    }
    setExpanded(next);
  };

  const toggleRow = (row: TreeRow) => {
    if (locked) return;
    const next = toggleNode(row.node, value);
    if (next !== value) onValueChange(new Set(next));
  };

  const focusRow = (index: number) => {
    const row = rows[index];
    if (!row) return;
    setActiveId(row.id);
    refs.current.get(row.id)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const row = rows[index];
    if (!row) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      toggleRow(row);
      return;
    }
    if (event.key.length === 1 && event.key !== "*") {
      const t = typed.current;
      window.clearTimeout(t.timer);
      t.text += event.key;
      t.timer = window.setTimeout(() => {
        t.text = "";
      }, 600);
      const hit = typeAhead(rows, index, t.text);
      if (hit !== index) focusRow(hit);
      return;
    }
    const move = nextFocus(rows, index, event.key);
    if (
      ![
        "ArrowDown",
        "ArrowUp",
        "ArrowLeft",
        "ArrowRight",
        "Home",
        "End",
        "*",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    if (move.expand) setOpen(move.expand, true);
    if (move.collapse) setOpen(move.collapse, false);
    if (move.index !== index) focusRow(move.index);
  };

  const scopeIds = nodes
    .flatMap((n) => enabledLeafIds(n))
    .filter((leaf) => !searching || filter.visible.has(leaf));
  const setAll = (on: boolean) => {
    const next = selectLeaves(value, scopeIds, on);
    if (next !== value) onValueChange(new Set(next));
  };

  const allGroups = useMemo(() => groupIds(nodes), [nodes]);
  const resultText = searching
    ? `${filter.matches.size} ${filter.matches.size === 1 ? "result" : "results"}`
    : null;
  const empty = !loading && rows.length === 0;

  return (
    <div
      data-slot="checkbox-tree"
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-lg border border-edge bg-surface",
        disabled && "opacity-60",
        className,
      )}
    >
      <div className="overflow-auto" style={{ maxHeight: height }}>
        <div className="sticky top-0 z-10 flex flex-col gap-2 border-b border-edge bg-surface p-2">
          {searchable ? (
            <div className="relative">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={query}
                disabled={disabled}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search"
                aria-controls={`${id}-tree`}
                placeholder="Search"
                className="ps-8"
              />
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
            {selectAll && !readOnly ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={disabled || loading}
                  onClick={() => setAll(true)}
                >
                  Select all
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={disabled || loading}
                  onClick={() => setAll(false)}
                >
                  Clear
                </Button>
              </>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={loading || searching}
              onClick={() => setExpanded(new Set(allGroups))}
            >
              Expand all
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={loading || searching}
              onClick={() => setExpanded(new Set())}
            >
              Collapse all
            </Button>
            <span
              role="status"
              className="ms-auto text-xs text-muted-foreground tabular-nums"
            >
              {summary(nodes, value)} selected
              {resultText ? ` · ${resultText}` : ""}
            </span>
          </div>
          {filters}
        </div>
        {loading ? (
          <div
            role="status"
            aria-busy="true"
            className="flex flex-col gap-2 p-3"
          >
            <span className="sr-only">Loading</span>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton
                key={i}
                className="h-5"
                style={{
                  marginInlineStart: (i % 3) * 20,
                  width: `${70 - (i % 3) * 10}%`,
                }}
              />
            ))}
          </div>
        ) : empty ? (
          <p
            role="status"
            className="p-6 text-center text-sm text-muted-foreground"
          >
            {emptyText
              ? emptyText(query)
              : searching
                ? `No matches for "${query}".`
                : "No options."}
          </p>
        ) : (
          <div
            id={`${id}-tree`}
            role="tree"
            aria-multiselectable="true"
            aria-label={labelledBy ? undefined : (ariaLabel ?? "Options")}
            aria-labelledby={labelledBy}
            aria-readonly={readOnly || undefined}
            className="py-1"
          >
            {rows.map((row, index) => {
              const node = row.node;
              const st = stateOf(row);
              const off = Boolean(node.disabled);
              const reasonId = `${id}-${row.id}-reason`;
              return (
                <div
                  key={row.id}
                  ref={(el) => {
                    if (el) refs.current.set(row.id, el);
                    else refs.current.delete(row.id);
                  }}
                  role="treeitem"
                  tabIndex={index === activeIndex ? 0 : -1}
                  aria-level={row.level}
                  aria-posinset={row.posinset}
                  aria-setsize={row.setsize}
                  aria-expanded={row.group ? row.expanded : undefined}
                  aria-checked={st.checked}
                  aria-disabled={off || disabled || undefined}
                  aria-describedby={
                    off && node.disabledReason ? reasonId : undefined
                  }
                  onFocus={(e) => {
                    if (e.target === e.currentTarget) setActiveId(row.id);
                  }}
                  onClick={() => {
                    setActiveId(row.id);
                    toggleRow(row);
                  }}
                  onKeyDown={(e) => onKeyDown(e, index)}
                  className={cn(
                    "flex min-h-11 items-start gap-2 py-1.5 pe-3 text-sm outline-hidden select-none hover:bg-accent/40 focus-visible:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:min-h-8",
                    locked || off ? "cursor-default" : "cursor-pointer",
                    off && "text-muted-foreground",
                  )}
                  style={{ paddingInlineStart: 8 + (row.level - 1) * 20 }}
                >
                  {row.group ? (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-hidden
                      className="grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground hover:bg-accent"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen([row.id], !row.expanded);
                      }}
                    >
                      <ChevronRightIcon
                        className={cn(
                          "size-4 transition-transform motion-reduce:transition-none",
                          row.expanded && "rotate-90",
                        )}
                      />
                    </button>
                  ) : (
                    <span aria-hidden className="size-6 shrink-0" />
                  )}
                  <Checkbox
                    aria-hidden
                    tabIndex={-1}
                    checked={
                      st.checked === "mixed" ? "indeterminate" : st.checked
                    }
                    disabled={off || disabled}
                    className="pointer-events-none mt-1.5 shrink-0"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={cn("truncate", row.group && "font-medium")}
                    >
                      {typeof node.label === "string" && searching ? (
                        <Highlight text={node.label} query={query} />
                      ) : (
                        node.label
                      )}
                      {off && node.disabledReason ? (
                        <span
                          id={reasonId}
                          className="ms-2 text-xs font-normal text-muted-foreground"
                        >
                          {node.disabledReason}
                        </span>
                      ) : null}
                    </span>
                    {node.description ? (
                      <span className="text-xs text-muted-foreground">
                        {node.description}
                      </span>
                    ) : null}
                  </span>
                  {row.group && showCounts && st.total > 0 ? (
                    <span className="mt-0.5 shrink-0 text-xs text-muted-foreground tabular-nums">
                      <span className="sr-only">Selected </span>
                      {st.selected}/{st.total}
                    </span>
                  ) : null}
                  {node.trailing ? (
                    <span
                      className="shrink-0"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      {node.trailing}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export { CheckboxTree };
export type { CheckboxTreeProps, TreeNode };
