export type ReportStateKind =
  | "ready"
  | "loading"
  | "error"
  | "empty"
  | "filtered-empty"
  | "forbidden"
  | "feature-off"
  | "not-found"
  | "stale-error";

export type ReportColumns = {
  base: 1 | 2;
  sm?: 2 | 3;
  md?: 2 | 3 | 4 | 5;
  print?: 2 | 3 | 4 | 5;
};

export type SectionBreak = "auto" | "before" | "avoid";

export type PaperSize = "a4" | "letter";

export function resolveReportState({
  loading = false,
  failed = false,
  hasData = false,
  filtersActive = false,
  notFound = false,
  allowed = true,
  featureOn = true,
}: {
  loading?: boolean;
  failed?: boolean;
  hasData?: boolean;
  filtersActive?: boolean;
  notFound?: boolean;
  allowed?: boolean;
  featureOn?: boolean;
}): ReportStateKind {
  if (!featureOn) return "feature-off";
  if (!allowed) return "forbidden";
  if (loading && !hasData) return "loading";
  if (notFound) return "not-found";
  if (failed && !hasData) return "error";
  if (failed) return "stale-error";
  if (!hasData) return filtersActive ? "filtered-empty" : "empty";
  return "ready";
}

const BASE = { 1: "grid-cols-1", 2: "grid-cols-2" } as const;
const SM = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;
const MD = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
} as const;
const PRINT = {
  2: "print:grid-cols-2",
  3: "print:grid-cols-3",
  4: "print:grid-cols-4",
  5: "print:grid-cols-5",
} as const;

function pick(
  table: Record<number, string>,
  key: number | undefined,
): string | undefined {
  return key === undefined ? undefined : table[key];
}

export function columnClasses(columns?: Partial<ReportColumns>): string {
  const base = pick(BASE, columns?.base) ?? BASE[1];
  return [
    base,
    pick(SM, columns?.sm),
    pick(MD, columns?.md),
    pick(PRINT, columns?.print),
  ]
    .filter(Boolean)
    .join(" ");
}

export function sectionBreakClass(
  sectionBreak: SectionBreak | undefined,
  sectionBreaks: "auto" | "always",
  index: number,
): string {
  if (sectionBreak === "before") return "print:break-before-page";
  const breakBefore =
    sectionBreaks === "always" && index > 0 ? "print:break-before-page" : "";
  if (sectionBreak === "avoid")
    return `${breakBefore} print:break-inside-avoid`.trim();
  return breakBefore;
}

export function pageStyleCss({
  paper = "a4",
  orientation = "portrait",
  marginMm = 12,
}: {
  paper?: PaperSize;
  orientation?: "portrait" | "landscape";
  marginMm?: number;
} = {}): string {
  const size = paper === "letter" ? "letter" : "A4";
  const margin = Number.isFinite(marginMm) ? Math.max(0, marginMm) : 12;
  return `@page { size: ${size} ${orientation}; margin: ${margin}mm; }`;
}

/** Rules for the report sheet; the caller scopes them to print media or to the preview attribute. */
export function printRules(scope: string): string {
  return [
    `${scope} [data-report-screen] { display: none !important; }`,
    `${scope} [data-report-print-only] { display: block !important; }`,
    `${scope} [data-report-sheet] { border: 0 !important; border-radius: 0 !important; box-shadow: none !important; background: #fff !important; color: #000 !important; padding: 0 !important; }`,
    `${scope} [data-slot="section-card"] { border: 0 !important; box-shadow: none !important; background: transparent !important; }`,
    `${scope} [data-report-section][data-break="avoid"], ${scope} [data-report-section] > [data-slot="stat-tile"] { break-inside: avoid; }`,
    `${scope} thead { display: table-header-group; }`,
    `${scope} tr { break-inside: avoid; }`,
    `${scope} a { text-decoration: none !important; color: inherit !important; }`,
    `${scope} [data-report-swatch] { print-color-adjust: exact; -webkit-print-color-adjust: exact; }`,
  ].join("\n");
}

export const SHELL_PRINT_RULES = [
  `[data-slot="app-shell-sidebar"], [data-slot="app-shell-header"], [data-slot="app-shell-subnav"], [data-slot="app-shell-bottom-stack"], [data-slot="app-shell-banner"] { display: none !important; }`,
  `[data-slot="app-shell-scroll"] { overflow: visible !important; height: auto !important; }`,
].join("\n");

export function formatGenerated(
  value: Date | string | number | null | undefined,
  locale = "en-GB",
  timeZone?: string,
): string {
  if (value === null || value === undefined || value === "") return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const text = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(date);
  return `Generated ${text}`;
}

export function reportAnnouncement(
  kind: ReportStateKind,
  label = "report",
  sectionCount = 0,
): string {
  switch (kind) {
    case "loading":
      return `Loading ${label}`;
    case "ready":
      return `${capitalize(label)} ready, ${sectionCount} ${sectionCount === 1 ? "section" : "sections"}`;
    case "error":
      return `Could not load ${label}`;
    case "stale-error":
      return `Could not refresh ${label}. Showing earlier data`;
    case "empty":
    case "filtered-empty":
      return `No data for ${label}`;
    case "forbidden":
      return `You do not have access to ${label}`;
    case "feature-off":
      return `${capitalize(label)} is turned off`;
    case "not-found":
      return `${capitalize(label)} not found`;
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function printableState(kind: ReportStateKind): boolean {
  return kind === "ready" || kind === "stale-error" || kind === "empty";
}
