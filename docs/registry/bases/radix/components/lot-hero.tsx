"use client";

import type { ReactNode } from "react";

import { EntityAvatar } from "@/registry/bases/radix/components/entity-avatar";
import { cn } from "@/registry/bases/radix/lib/utils";

export type LotHeroState =
  | "bidding"
  | "sealed"
  | "paused"
  | "reconnecting"
  | "closed";

export type LotHeroProps = {
  name: string;
  imageUrl?: string | null;
  /** Short facts under the name: role, tier, Outfit. */
  details?: readonly string[];
  /** Extra labelled values (Custom fields). */
  facts?: readonly { label: string; value: ReactNode }[];
  /** The price to beat, already formatted ("16,500"); null before the first Bid. */
  price: string | null;
  /** Under the price, e.g. "Base 5,000 · Step 500". */
  priceNote?: ReactNode;
  /** Who leads. Named on every price (never a bare number). */
  leader?: { name: string; colour?: string | null } | null;
  /** The server countdown, already formatted ("0:07"); null when there is none. */
  countdown?: { label: string; urgent: boolean } | null;
  state: LotHeroState;
  /** One line on the stage, e.g. "Right to match: waiting for the other team". */
  stageNote?: ReactNode;
  /** Status chips beside the name. */
  badges?: ReactNode;
  /** Top right, beside the name: a small control such as a shortcuts button. */
  aside?: ReactNode;
  /** Controls under the price, in one row. */
  actions?: ReactNode;
  /** Controls in labelled groups, one per risk level; drawn after `actions`, so a level-2 button never sits beside a level-0 one. */
  actionGroups?: readonly LotHeroActionGroup[];
  /** Under the controls: a meter, the ticker. */
  children?: ReactNode;
  className?: string;
};

export type LotHeroActionGroup = {
  label: string;
  actions: ReactNode;
};

const STATE_WORD: Record<Exclude<LotHeroState, "bidding">, string> = {
  sealed: "Hidden bids",
  paused: "Paused",
  reconnecting: "Reconnecting…",
  closed: "Closed",
};

export function LotHero(props: LotHeroProps) {
  const counting = props.state === "bidding" || props.state === "sealed";
  const timer = counting && props.countdown ? props.countdown.label : null;
  const groups = props.actionGroups ?? [];
  return (
    <section
      data-slot="lot-hero"
      aria-label={`Live Lot: ${props.name}`}
      className={cn(
        "grid min-w-0 overflow-hidden rounded-xl border border-edge bg-card pb-4 shadow-[var(--depth-md)]",
        props.className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3 px-4 pt-4">
        <EntityAvatar
          name={props.name}
          imageUrl={props.imageUrl ?? null}
          size="lg"
          shape="square"
        />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 className="truncate text-lg leading-tight font-semibold">
              {props.name}
            </h2>
            {props.badges}
          </div>
          {props.details?.length ? (
            <p className="truncate text-sm text-muted-foreground">
              {props.details.join(" · ")}
            </p>
          ) : null}
          {props.facts?.length ? (
            <dl className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs">
              {props.facts.map((f) => (
                <div key={f.label} className="flex gap-1">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd className="font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        {props.aside ? <div className="shrink-0">{props.aside}</div> : null}
      </div>

      <div className="mx-4 mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-4 rounded-lg border border-edge bg-surface-sunken px-4 py-3">
        <div className="grid min-w-0 gap-1">
          <p className="truncate text-4xl leading-none font-semibold tabular-nums">
            {props.price ?? "No Bid yet"}
          </p>
          <p className="flex min-w-0 items-center gap-2 text-sm">
            {props.leader ? (
              <>
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full bg-primary"
                  style={
                    props.leader.colour
                      ? { backgroundColor: props.leader.colour }
                      : undefined
                  }
                />
                <span className="truncate font-medium">
                  {props.leader.name}
                </span>
                <span className="shrink-0 text-muted-foreground">leads</span>
              </>
            ) : (
              <span className="text-muted-foreground">Nobody leads yet</span>
            )}
          </p>
        </div>
        <div className="grid justify-items-end gap-1">
          <span
            role="timer"
            aria-live="off"
            className={cn(
              "text-5xl leading-none font-semibold tabular-nums",
              timer && props.countdown?.urgent && "text-destructive",
              !timer && "text-2xl text-muted-foreground",
            )}
          >
            {timer ??
              (props.state === "bidding" ? "–" : STATE_WORD[props.state])}
          </span>
          {props.stageNote ? (
            <span className="text-xs text-muted-foreground">
              {props.stageNote}
            </span>
          ) : null}
        </div>
        {props.priceNote ? (
          <p className="col-span-2 text-xs text-muted-foreground">
            {props.priceNote}
          </p>
        ) : null}
      </div>

      {props.actions || groups.length ? (
        <div className="flex min-w-0 flex-wrap items-end gap-x-6 gap-y-3 px-4 pt-4">
          {props.actions ? (
            <div className="flex flex-wrap gap-2">{props.actions}</div>
          ) : null}
          {groups.map((g) => (
            <fieldset key={g.label} className="m-0 min-w-0 border-0 p-0">
              <legend className="mb-1.5 p-0 text-xs font-medium text-muted-foreground">
                {g.label}
              </legend>
              <div className="flex flex-wrap gap-2">{g.actions}</div>
            </fieldset>
          ))}
        </div>
      ) : null}
      {props.children ? (
        <div className="mt-4 min-w-0 border-t border-edge px-4 pt-4">
          {props.children}
        </div>
      ) : null}
    </section>
  );
}
