"use client";

import { RotateCcwIcon, RotateCwIcon } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { EntityAvatar } from "@/registry/bases/radix/components/entity-avatar";
import { safeHref } from "@/registry/bases/radix/components/entity-cells-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type PlayerIdCardField = {
  label: string;
  value: ReactNode;
  mono?: boolean;
};

export type PlayerIdCardProps = {
  /** The name the player is known by; also the portrait's fallback initials. */
  name: string;
  photoUrl?: string | null;
  /** Second line, e.g. the in-game name. */
  secondary?: string | null;
  /** The card's number, e.g. a player ID; printed like an ID number and copyable. */
  idNumber?: string | null;
  /** Small caps line at the top, e.g. "Player · NFE". */
  kicker?: string;
  /** Pill beside the name, e.g. a Captain badge. */
  badge?: ReactNode;
  /** The team whose logo is pressed on the card like a stamp. */
  stamp?: { name: string; imageUrl?: string | null } | null;
  fields?: readonly PlayerIdCardField[];
  /** The name links here. */
  href?: string;
  /** Buttons in the card's footer. */
  actions?: ReactNode;
  /** The back of the card, with more about the player; given, the card gets a "More details" button that turns it over. */
  back?: ReactNode;
  className?: string;
};

export function PlayerIdCard(props: PlayerIdCardProps) {
  const [flipped, setFlipped] = useState(false);
  if (!props.back) return <CardFront {...props} />;
  return (
    <div
      data-slot="player-id-card-flip"
      data-flipped={flipped || undefined}
      className={cn("relative h-full [perspective:1400px]", props.className)}
    >
      <div
        className={cn(
          "relative h-full transition-transform duration-700 ease-[cubic-bezier(0.3,1.3,0.5,1)] [transform-style:preserve-3d] motion-reduce:transition-none",
          flipped && "[transform:rotateY(180deg)]",
        )}
      >
        <div
          className="h-full [backface-visibility:hidden]"
          inert={flipped}
          aria-hidden={flipped || undefined}
        >
          <CardFront
            {...props}
            className={undefined}
            flip={
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setFlipped(true)}
              >
                <RotateCwIcon aria-hidden />
                More details
              </Button>
            }
          />
        </div>
        <div
          className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]"
          inert={!flipped}
          aria-hidden={!flipped || undefined}
        >
          <CardBack
            name={props.name}
            photoUrl={props.photoUrl}
            stamp={props.stamp}
            onFlip={() => setFlipped(false)}
          >
            {props.back}
          </CardBack>
        </div>
      </div>
    </div>
  );
}

function CardBack(props: {
  name: string;
  photoUrl?: string | null;
  stamp?: PlayerIdCardProps["stamp"];
  onFlip(): void;
  children: ReactNode;
}) {
  const logo = props.stamp?.imageUrl?.trim() || null;
  const mark = logo ? safeHref(logo) : null;
  return (
    <article
      data-slot="player-id-card-back"
      aria-label={`More about ${props.name}`}
      className="relative isolate flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs"
    >
      {mark ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 [background-size:60%] bg-contain bg-center bg-no-repeat opacity-[0.06] dark:opacity-[0.09]"
          style={{ backgroundImage: `url("${mark}")` }}
        />
      ) : null}
      <div className="flex items-center gap-2 border-b border-dashed px-3 py-2">
        <EntityAvatar
          name={props.name}
          imageUrl={props.photoUrl}
          size="sm"
          preview={false}
        />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">
          {props.name}
        </p>
        <Button size="sm" variant="ghost" onClick={props.onFlip}>
          <RotateCcwIcon aria-hidden />
          Front
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 text-sm">
        {props.children}
      </div>
    </article>
  );
}

function CardFront({
  name,
  photoUrl,
  secondary,
  idNumber,
  kicker,
  badge,
  stamp,
  fields = [],
  href,
  actions,
  className,
  flip,
}: PlayerIdCardProps & { flip?: ReactNode }) {
  const photo = photoUrl?.trim() || null;
  // Only a web link goes into the CSS background (normalised, so it is quoted safely).
  const art = photo ? safeHref(photo) : null;
  const logo = stamp?.imageUrl?.trim() || null;
  return (
    <article
      data-slot="player-id-card"
      className={cn(
        "relative isolate flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs",
        className,
      )}
    >
      {art ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-2/5 [mask-image:linear-gradient(to_left,black,transparent)] bg-cover bg-center opacity-20 saturate-150 dark:opacity-25"
          style={{ backgroundImage: `url("${art}")` }}
        />
      ) : null}
      {stamp && (logo || stamp.name) ? (
        <div
          aria-hidden
          data-slot="player-id-card-stamp"
          className="pointer-events-none absolute top-3 right-3 z-10 flex size-16 rotate-[-8deg] items-center justify-center rounded-full border-2 border-dashed border-foreground/30 bg-background p-1 shadow-md"
        >
          {logo ? (
            // A decorative stamp, so next/image is not needed.
            <img
              src={logo}
              alt=""
              className="size-full rounded-full object-cover"
            />
          ) : (
            <span className="text-xs font-semibold tracking-widest uppercase">
              {stamp.name.slice(0, 3)}
            </span>
          )}
        </div>
      ) : null}

      <div className="grid flex-1 grid-cols-[6rem_minmax(0,1fr)] gap-4 p-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
        {/* The frame sets the 3:4 portrait; the avatar (and its preview button) fill it. */}
        <div className="relative aspect-[3/4] w-full self-start overflow-hidden rounded-lg shadow-md ring-1 ring-foreground/10 [&_[data-slot=entity-avatar]]:size-full [&_[data-slot=entity-avatar]]:rounded-lg [&>*]:absolute [&>*]:inset-0 [&>*]:size-full">
          <EntityAvatar
            name={name}
            imageUrl={photo}
            shape="square"
            className="text-2xl"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2 pr-14">
          {kicker ? (
            <p className="truncate text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              {kicker}
            </p>
          ) : null}
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            {href ? (
              <Link
                href={href}
                className="min-w-0 truncate text-base leading-tight font-semibold underline-offset-4 hover:underline"
              >
                {name}
              </Link>
            ) : (
              <span className="min-w-0 truncate text-base leading-tight font-semibold">
                {name}
              </span>
            )}
            {badge}
          </div>
          {secondary ? (
            <p className="-mt-1 truncate text-sm text-muted-foreground">
              {secondary}
            </p>
          ) : null}
          {idNumber ? (
            <div className="flex items-center gap-1">
              <span className="rounded-md border border-dashed bg-background/60 px-1.5 py-0.5 font-mono text-xs tracking-wider tabular-nums backdrop-blur-sm">
                {idNumber}
              </span>
              <CopyButton value={idNumber} label={`Copy ${name}'s ID`} />
            </div>
          ) : null}
          {fields.length ? (
            <dl className="mt-1 grid gap-y-1.5 text-sm">
              {fields.map((f) => (
                <div key={f.label} className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{f.label}</dt>
                  <dd
                    className={cn(
                      "truncate font-medium",
                      f.mono && "font-mono",
                    )}
                  >
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
      {actions || flip ? (
        <div className="flex items-center justify-between gap-1 border-t border-dashed bg-background/40 px-3 py-2 backdrop-blur-sm">
          {flip ?? <span />}
          {actions}
        </div>
      ) : null}
    </article>
  );
}
