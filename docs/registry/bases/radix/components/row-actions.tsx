"use client";

import Link from "next/link";
import { type ComponentType, type ReactNode, useState } from "react";

import type { OutcomeResult } from "@/registry/bases/radix/components/outcome-flow-logic";

import { ActionMenu } from "@/registry/bases/radix/components/action-menu";
import { isExternalHref } from "@/registry/bases/radix/components/action-menu-logic";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type RowAction = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  destructive?: boolean;
  /** Why it is unavailable; the action stays visible. */
  disabledReason?: string;
  /** Asks first, through the outcome-flow ConfirmDialog. Its result wording is used. */
  confirm?: {
    title: string;
    description?: ReactNode;
    confirmLabel?: string;
  };
  /** Navigates instead of running `onSelect`; not combinable with `confirm`. */
  href?: string;
  /** May be async. With `confirm`, a returned string / throw drives the result screen. */
  onSelect?(): OutcomeResult | Promise<OutcomeResult>;
};

export function RowActions({
  actions,
  inline = 1,
  label = "Actions",
  className,
}: {
  actions: readonly RowAction[];
  /** How many actions stay visible as buttons. Default 1; below sm all go to the menu. */
  inline?: number;
  /** Accessible name of the overflow menu, e.g. "Actions for alpha.example.com". */
  label?: string;
  className?: string;
}) {
  const [asking, setAsking] = useState<RowAction | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const run = async (a: RowAction) => {
    if (a.href || !a.onSelect) return;
    if (a.confirm) {
      setAsking(a);
      return;
    }
    setBusy(a.id);
    setFailure(null);
    try {
      await a.onSelect();
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "Action failed");
    } finally {
      setBusy(null);
    }
  };

  const shown = actions.slice(0, inline);
  const overflow = actions.slice(inline);
  const toMenu = (list: readonly RowAction[]) => {
    const items = list.map((a) => ({
      id: a.id,
      label: a.label,
      icon: a.icon,
      destructive: a.destructive,
      href: a.href,
      disabledReason:
        a.disabledReason ?? (busy ? "Another action is running" : undefined),
      onSelect: () => void run(a),
    }));
    return [
      items.filter((i) => !i.destructive),
      items.filter((i) => i.destructive),
    ];
  };

  return (
    <div
      data-slot="row-actions"
      className={cn("flex items-center gap-1", className)}
    >
      {shown.map((a) => {
        const Icon = a.icon;
        return (
          <Hint key={a.id} content={a.disabledReason}>
            <span className="max-sm:hidden">
              <Button
                variant={a.destructive ? "outline" : "ghost"}
                size="sm"
                asChild={Boolean(a.href) && !a.disabledReason && busy === null}
                disabled={Boolean(a.disabledReason) || busy !== null}
                aria-busy={busy === a.id || undefined}
                className={cn(
                  a.destructive && "text-destructive hover:text-destructive",
                )}
                onClick={a.href ? undefined : () => void run(a)}
              >
                {a.href && !a.disabledReason && busy === null ? (
                  <Link
                    href={a.href}
                    {...(isExternalHref(a.href)
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {Icon ? <Icon aria-hidden /> : null}
                    {a.label}
                  </Link>
                ) : (
                  <>
                    {Icon ? <Icon aria-hidden /> : null}
                    {a.label}
                  </>
                )}
              </Button>
            </span>
          </Hint>
        );
      })}
      {actions.length > 0 ? (
        <>
          {/* Narrow screens: everything in the menu. */}
          <span className="sm:hidden">
            <ActionMenu label={label} groups={toMenu(actions)} />
          </span>
          {overflow.length > 0 ? (
            <span className="max-sm:hidden">
              <ActionMenu label={label} groups={toMenu(overflow)} />
            </span>
          ) : null}
        </>
      ) : null}
      <output aria-live="polite" className="sr-only">
        {failure ?? ""}
      </output>
      {/* The sr-only <output> above announces it; do not alert a second time. */}
      {failure ? (
        <span aria-hidden className="text-xs text-destructive">
          {failure}
        </span>
      ) : null}
      {asking?.confirm ? (
        <ConfirmDialog
          open
          onOpenChange={(o) => {
            if (!o) setAsking(null);
          }}
          title={asking.confirm.title}
          description={asking.confirm.description}
          confirmLabel={asking.confirm.confirmLabel ?? asking.label}
          destructive={asking.destructive}
          onConfirm={() => asking.onSelect?.()}
        />
      ) : null}
    </div>
  );
}
