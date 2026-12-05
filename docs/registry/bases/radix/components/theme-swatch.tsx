import { cn } from "@/registry/bases/radix/lib/utils";

/** Corner family of a theme's buttons, drawn on the swatch's button chip. */
export type ThemeSwatchShape =
  | "rounded"
  | "chamfer"
  | "notch"
  | "angled"
  | "corner";

// Cut corners as a clip path, so the shape reads at icon size.
const CHIP_CLIP: Record<ThemeSwatchShape, string | undefined> = {
  rounded: undefined,
  chamfer:
    "polygon(25% 0, 75% 0, 100% 25%, 100% 75%, 75% 100%, 25% 100%, 0 75%, 0 25%)",
  notch: "polygon(0 0, 70% 0, 100% 30%, 100% 100%, 30% 100%, 0 70%)",
  angled: "polygon(18% 0, 100% 0, 82% 100%, 0 100%)",
  corner: "polygon(0 0, 100% 0, 100% 70%, 70% 100%, 0 100%)",
};

export function ThemeSwatch({
  colors,
  shape,
  size = "md",
  className,
}: {
  colors: {
    background: string;
    foreground: string;
    primary: string;
    landingBase: string;
  };
  shape: ThemeSwatchShape;
  /** "fill" takes its container's size, e.g. a picker option's icon tile. */
  size?: "sm" | "md" | "fill";
  className?: string;
}) {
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
      style={{ backgroundColor: colors.landingBase }}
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
          className={cn(
            "block h-[34%] w-[80%]",
            shape === "rounded" && "rounded-[3px]",
          )}
          style={{
            backgroundColor: colors.primary,
            clipPath: CHIP_CLIP[shape],
          }}
        />
      </span>
    </span>
  );
}
