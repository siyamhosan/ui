export type ContentWidth = "narrow" | "form" | "default" | "wide" | "full";

// Literal classes, since Tailwind must see them whole.
export const CONTENT_WIDTH: Record<ContentWidth, string> = {
  narrow: "max-w-xl",
  form: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-[100rem]",
  full: "max-w-none",
};

export const PAGE_GAP = "gap-4 lg:gap-6";

export const PAGE_PADDING_X = "px-3 sm:px-4 lg:px-6";

export const PAGE_PADDING_Y = "py-3 sm:py-4 lg:py-6";

/** CSS variables the app shell sets, so sticky regions and full-height frames never hard-code shell sizes. */
export const LAYOUT_VARS = {
  headerHeight: "--app-header-height",
  subnavHeight: "--app-subnav-height",
  bottomBarHeight: "--app-bottom-bar-height",
  sidebarWidth: "--app-sidebar-width",
} as const;

export type LayoutVar = keyof typeof LAYOUT_VARS;

/** Builds a `top` value that clears the shell header and subnav, plus an optional extra offset. */
export function stickyTop(
  extra = "0px",
  include: readonly LayoutVar[] = ["headerHeight", "subnavHeight"],
): string {
  const parts = include.map((key) => `var(${LAYOUT_VARS[key]}, 0px)`);
  if (extra !== "0px" && extra !== "0") parts.push(extra);
  return parts.length === 1
    ? (parts[0] as string)
    : `calc(${parts.join(" + ")})`;
}

/** Builds a height that fills the viewport under the shell chrome, for full-height frames such as workspaces. */
export function fillHeight(extra = "0px"): string {
  const parts = [
    "100dvh",
    `var(${LAYOUT_VARS.headerHeight}, 0px)`,
    `var(${LAYOUT_VARS.subnavHeight}, 0px)`,
  ];
  if (extra !== "0px" && extra !== "0") parts.push(extra);
  return `calc(${parts.join(" - ")})`;
}

/** Bottom padding that keeps content clear of sticky bottom bars and the phone safe area. */
export const BOTTOM_CLEARANCE = `calc(var(${LAYOUT_VARS.bottomBarHeight}, 0px) + env(safe-area-inset-bottom, 0px))`;
