import {
  ThemeSwatch,
  type ThemeSwatchShape,
} from "@/registry/bases/radix/components/theme-swatch";

const THEMES: {
  name: string;
  shape: ThemeSwatchShape;
  colors: {
    background: string;
    foreground: string;
    primary: string;
    landingBase: string;
  };
}[] = [
  {
    name: "Harbor",
    shape: "rounded",
    colors: {
      background: "#f8fafc",
      foreground: "#0f172a",
      primary: "#2563eb",
      landingBase: "#dbeafe",
    },
  },
  {
    name: "Ember",
    shape: "chamfer",
    colors: {
      background: "#fff7ed",
      foreground: "#431407",
      primary: "#ea580c",
      landingBase: "#fed7aa",
    },
  },
  {
    name: "Moss",
    shape: "notch",
    colors: {
      background: "#f7fee7",
      foreground: "#1a2e05",
      primary: "#4d7c0f",
      landingBase: "#d9f99d",
    },
  },
  {
    name: "Dusk",
    shape: "angled",
    colors: {
      background: "#1e1b4b",
      foreground: "#e0e7ff",
      primary: "#818cf8",
      landingBase: "#312e81",
    },
  },
  {
    name: "Slate",
    shape: "corner",
    colors: {
      background: "#18181b",
      foreground: "#fafafa",
      primary: "#a1a1aa",
      landingBase: "#3f3f46",
    },
  },
];

export default function ThemeSwatchDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-4">
        {THEMES.map((t) => (
          <div key={t.name} className="flex flex-col items-center gap-1.5">
            <ThemeSwatch
              colors={t.colors}
              shape={t.shape}
              className="size-14"
            />
            <span className="text-xs text-muted-foreground">{t.name}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <ThemeSwatch colors={THEMES[0]!.colors} shape="rounded" size="sm" />
        <span className="text-sm">Harbor</span>
        <ThemeSwatch colors={THEMES[0]!.colors} shape="rounded" />
      </div>
    </div>
  );
}
