import { cn } from "@/registry/bases/radix/lib/utils";

export type ThemeSwatchProps = {
  /** The theme colours; `muted` tints the tile behind the card and defaults to a blend of the other two. */
  colors: {
    background: string;
    foreground: string;
    primary: string;
    muted?: string;
  };
  /** "fill" takes its container's size, e.g. a picker option's icon tile. */
  size?: "sm" | "md" | "fill";
  /** A CSS length for the button chip's corners, such as "0" or "9999px". */
  radius?: string;
  className?: string;
};

export function ThemeSwatch({
  colors,
  radius = "3px",
  size = "md",
  className,
}: ThemeSwatchProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="theme-swatch"
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-md border border-edge",
        size === "sm" && "size-5",
        size === "md" && "size-9",
        size === "fill" && "size-full rounded-[inherit] border-0",
        className,
      )}
      style={{
        backgroundColor:
          colors.muted ??
          `color-mix(in srgb, ${colors.background} 85%, ${colors.foreground})`,
      }}
    >
      <span
        className="flex h-[70%] w-[70%] flex-col items-start justify-center gap-[12%] rounded-[2px] px-[14%]"
        style={{ backgroundColor: colors.background }}
      >
        <span
          className="block h-[2px] w-full rounded-full"
          style={{ backgroundColor: colors.foreground }}
        />
        <span
          className="block h-[34%] w-[80%]"
          style={{ backgroundColor: colors.primary, borderRadius: radius }}
        />
      </span>
    </span>
  );
}
