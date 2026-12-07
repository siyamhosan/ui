export type DetailStateKind =
  | "ready"
  | "loading"
  | "error"
  | "not-found"
  | "forbidden"
  | "feature-off"
  | "stale-error";

export function resolveDetailState(input: {
  loading?: boolean;
  failed?: boolean;
  hasData?: boolean;
  notFound?: boolean;
  allowed?: boolean;
  featureOn?: boolean;
}): DetailStateKind {
  const {
    loading = false,
    failed = false,
    hasData = false,
    notFound = false,
    allowed = true,
    featureOn = true,
  } = input;
  if (!featureOn) return "feature-off";
  if (!allowed) return "forbidden";
  if (loading && !hasData) return "loading";
  if (notFound) return "not-found";
  if (failed) return hasData ? "stale-error" : "error";
  return "ready";
}

export function detailAnnouncement(
  kind: DetailStateKind,
  noun = "record",
): string {
  const name = noun.trim() || "record";
  const cap = name.charAt(0).toUpperCase() + name.slice(1);
  switch (kind) {
    case "loading":
      return `Loading ${name}`;
    case "error":
      return `Could not load ${name}`;
    case "stale-error":
      return `Could not refresh ${name}`;
    case "not-found":
      return `${cap} not found`;
    case "forbidden":
      return `You do not have access to this ${name}`;
    case "feature-off":
      return "This feature is off";
    default:
      return "";
  }
}

export type AsidePlacement = "before" | "after";

export function mobileOrder(
  placement: AsidePlacement = "after",
): ("main" | "aside")[] {
  return placement === "before" ? ["aside", "main"] : ["main", "aside"];
}

export function asideShouldStick({
  asideHeight,
  viewportHeight,
  topOffset,
}: {
  asideHeight: number;
  viewportHeight: number;
  topOffset: number;
}): boolean {
  if (!(asideHeight > 0)) return false;
  return asideHeight <= viewportHeight - topOffset;
}

export function duplicatePrimary({
  hasBar,
  isDesktop,
}: {
  hasBar: boolean;
  isDesktop: boolean;
}): "header" | "bar" {
  return hasBar && !isDesktop ? "bar" : "header";
}

export const ASIDE_WIDTH = {
  sm: "lg:grid-cols-[minmax(0,1fr)_18rem]",
  md: "lg:grid-cols-[minmax(0,1fr)_20rem]",
  lg: "lg:grid-cols-[minmax(0,1fr)_24rem]",
} as const;
