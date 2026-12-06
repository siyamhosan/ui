"use client";

import { MoreHorizontalIcon } from "lucide-react";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import {
  actionKind,
  chunkRadios,
  isExternalHref,
  type MenuAction,
  type MenuGroupInput,
  visibleGroups,
} from "@/registry/bases/radix/components/action-menu-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/bases/radix/ui/dropdown-menu";

export type {
  MenuAction,
  MenuGroupInput,
} from "@/registry/bases/radix/components/action-menu-logic";

function ItemBody({ a }: { a: MenuAction }) {
  const Icon = a.icon;
  return (
    <>
      {Icon ? <Icon aria-hidden /> : null}
      <span className="grid min-w-0 gap-0.5">
        <span className="truncate">{a.label}</span>
        {a.disabledReason ? (
          <span className="text-xs whitespace-normal text-muted-foreground">
            {a.disabledReason}
          </span>
        ) : null}
      </span>
      {a.shortcut && !a.disabledReason ? (
        <DropdownMenuShortcut>{a.shortcut}</DropdownMenuShortcut>
      ) : null}
    </>
  );
}

function MenuItems({ items }: { items: readonly MenuAction[] }) {
  return (
    <>
      {chunkRadios(items).map((entry) => {
        if ("radios" in entry) {
          const current = entry.radios.find((r) => r.checked)?.id ?? "";
          return (
            <DropdownMenuRadioGroup
              key={entry.radios[0]?.id}
              value={current}
              onValueChange={(id) =>
                entry.radios.find((r) => r.id === id)?.onSelect?.()
              }
            >
              {entry.radios.map((r) => (
                <DropdownMenuRadioItem
                  key={r.id}
                  value={r.id}
                  disabled={Boolean(r.disabledReason)}
                >
                  <ItemBody a={r} />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          );
        }
        return <MenuEntry key={entry.id} a={entry} />;
      })}
    </>
  );
}

function MenuEntry({ a }: { a: MenuAction }) {
  const kind = actionKind(a);
  const disabled = Boolean(a.disabledReason);
  const variant = a.destructive ? "destructive" : "default";
  const className = cn(disabled && "items-start");
  if (kind === "submenu") {
    const Icon = a.icon;
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger disabled={disabled}>
          {Icon ? <Icon aria-hidden /> : null}
          <span className="min-w-0 truncate">{a.label}</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <MenuItems items={a.children ?? []} />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  }
  if (kind === "link" && a.href) {
    const external = isExternalHref(a.href);
    return (
      <DropdownMenuItem asChild variant={variant} className={className}>
        {external ? (
          <a href={a.href} target="_blank" rel="noopener noreferrer">
            <ItemBody a={a} />
          </a>
        ) : (
          <Link href={a.href}>
            <ItemBody a={a} />
          </Link>
        )}
      </DropdownMenuItem>
    );
  }
  if (kind === "checkbox") {
    return (
      <DropdownMenuCheckboxItem
        checked={a.checked ?? false}
        disabled={disabled}
        onCheckedChange={() => a.onSelect?.()}
        className={className}
      >
        <ItemBody a={a} />
      </DropdownMenuCheckboxItem>
    );
  }
  return (
    <DropdownMenuItem
      disabled={disabled}
      variant={variant}
      onSelect={a.onSelect}
      className={className}
    >
      <ItemBody a={a} />
    </DropdownMenuItem>
  );
}

export function ActionMenu({
  groups,
  label = "Actions",
  trigger,
  className,
}: {
  groups: readonly MenuGroupInput[];
  /** Accessible name of the default trigger, e.g. "Actions for Project Alpha". */
  label?: string;
  trigger?: ReactNode;
  className?: string;
}) {
  const visible = visibleGroups(groups);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {trigger ?? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            data-slot="action-menu-trigger"
            className={className}
          >
            <MoreHorizontalIcon aria-hidden />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        data-slot="action-menu"
        className="min-w-48"
      >
        {visible.map((group, gi) => (
          <Fragment key={gi}>
            {gi > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuGroup>
              {group.label ? (
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  {group.label}
                </DropdownMenuLabel>
              ) : null}
              <MenuItems items={group.items} />
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
