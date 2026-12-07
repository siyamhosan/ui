import { InfoIcon } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import type { StatusTone } from "@/registry/bases/radix/components/status-tone-logic";

import { Amount } from "@/registry/bases/radix/components/amount";
import { formatAmount } from "@/registry/bases/radix/components/amount-logic";
import { Hint } from "@/registry/bases/radix/components/hint";
import {
  computeTotal,
  dueState,
  groupLines,
  signedValue,
  type TotalsLine,
  visibleLines,
} from "@/registry/bases/radix/components/totals-summary-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Separator } from "@/registry/bases/radix/ui/separator";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type {
  TotalsKind,
  TotalsLine,
} from "@/registry/bases/radix/components/totals-summary-logic";

export type TotalsSummaryProps = {
  lines: readonly TotalsLine[];
  /** ISO 4217 code. */
  currency: string;
  locale?: string;
  /** Text after a paid-in-full due line. */
  settledLabel?: ReactNode;
  /** Label shown instead of a negative due line. */
  creditLabel?: ReactNode;
  footnote?: ReactNode;
  loading?: boolean;
  size?: "sm" | "md";
  /** Colours a due amount above zero. */
  dueAccent?: boolean;
  /** Announces the total politely whenever it changes. */
  announceTotal?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

const TONE_TEXT: Record<StatusTone, string> = {
  success: "text-success",
  warning: "text-warning",
  error: "text-destructive",
  info: "text-info",
  neutral: "text-muted-foreground",
};

function Row({
  line,
  currency,
  locale,
  size,
  loading,
  settledLabel,
  creditLabel,
  dueAccent,
}: {
  line: TotalsLine;
  currency: string;
  locale?: string;
  size: "sm" | "md";
  loading?: boolean;
  settledLabel: ReactNode;
  creditLabel: ReactNode;
  dueAccent?: boolean;
}) {
  const kind = line.kind ?? "line";
  let value = signedValue(line);
  let label = line.label;
  let tone = line.tone ? TONE_TEXT[line.tone] : "";
  if (kind === "due" && value !== null) {
    const state = dueState(value);
    if (state === "credit") {
      label = creditLabel;
      value = Math.abs(value);
      tone ||= "text-success";
    } else if (state === "settled") {
      label = settledLabel;
      tone ||= "text-muted-foreground";
    } else if (dueAccent) tone ||= "text-destructive";
  }
  if (kind === "discount" && value !== 0) tone ||= "text-success";
  if (kind === "info") tone ||= "text-muted-foreground";
  const emphasised = kind === "total";
  return (
    <div
      data-slot="totals-row"
      data-kind={kind}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4",
        emphasised
          ? "text-base font-semibold"
          : size === "sm"
            ? "text-xs"
            : "text-sm",
      )}
    >
      <dt className="min-w-0 text-foreground/80">
        <span className="inline-flex items-center gap-1">
          <span className={cn(emphasised && "text-foreground")}>{label}</span>
          {line.hint ? (
            <Hint content={line.hint}>
              <button
                type="button"
                aria-label="More information"
                className="grid size-4 place-items-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <InfoIcon aria-hidden="true" className="size-3.5" />
              </button>
            </Hint>
          ) : null}
        </span>
        {line.sublabel ? (
          <span className="block text-xs font-normal text-muted-foreground">
            {line.sublabel}
          </span>
        ) : null}
      </dt>
      <dd className={cn("m-0 text-right", tone)}>
        {loading ? (
          <output aria-busy="true" className="inline-block">
            <span className="sr-only">Loading</span>
            <Skeleton className={cn("h-4 w-16", emphasised && "h-5 w-20")} />
          </output>
        ) : (
          <Amount
            value={value}
            currency={currency}
            locale={locale}
            weight={emphasised ? "semibold" : "normal"}
            fallback="-"
          />
        )}
      </dd>
    </div>
  );
}

export function TotalsSummary({
  lines,
  currency,
  locale,
  settledLabel = "Paid in full",
  creditLabel = "Credit",
  footnote,
  loading,
  size = "md",
  dueAccent,
  announceTotal,
  className,
  ...aria
}: TotalsSummaryProps) {
  const shown = visibleLines(lines);
  if (shown.length === 0) return null;
  const groups = groupLines(shown);
  const blocks = [groups.lines, groups.total, groups.settlements].filter(
    (g) => g.length > 0,
  );
  const totalLine = groups.total[0];
  const announced = totalLine ? (totalLine.value ?? computeTotal(lines)) : null;
  return (
    <div
      data-slot="totals-summary"
      data-size={size}
      role={aria["aria-label"] || aria["aria-labelledby"] ? "group" : undefined}
      {...aria}
      className={cn("grid min-w-0 gap-2", className)}
    >
      {blocks.map((block, i) => (
        <Fragment key={block[0]?.key}>
          {i > 0 ? <Separator className="my-1" /> : null}
          <dl className="m-0 grid gap-2">
            {block.map((line) => (
              <Row
                key={line.key}
                line={line}
                currency={currency}
                locale={locale}
                size={size}
                loading={loading}
                settledLabel={settledLabel}
                creditLabel={creditLabel}
                dueAccent={dueAccent}
              />
            ))}
          </dl>
        </Fragment>
      ))}
      {footnote ? (
        <p className="text-xs text-muted-foreground">{footnote}</p>
      ) : null}
      {announceTotal ? (
        <span role="status" className="sr-only">
          {loading || announced === null
            ? ""
            : `Total ${formatAmount(announced, { currency, locale }).srText}`}
        </span>
      ) : null}
    </div>
  );
}
