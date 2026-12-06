import { ThemeSwatch } from "@/registry/bases/radix/components/theme-swatch";

const THEMES: {
  name: string;
  radius: string;
  colors: {
    background: string;
    foreground: string;
    primary: string;
    muted: string;
  };
}[] = [
  {
    name: "Harbor",
    radius: "3px",
    colors: {
      background: "#f8fafc",
      foreground: "#0f172a",
      primary: "#2563eb",
      muted: "#dbeafe",
    },
  },
  {
    name: "Ember",
    radius: "0",
    colors: {
      background: "#fff7ed",
      foreground: "#431407",
      primary: "#ea580c",
      muted: "#fed7aa",
    },
  },
  {
    name: "Moss",
    radius: "1px",
    colors: {
      background: "#f7fee7",
      foreground: "#1a2e05",
      primary: "#4d7c0f",
      muted: "#d9f99d",
    },
  },
  {
    name: "Dusk",
    radius: "6px",
    colors: {
      background: "#1e1b4b",
      foreground: "#e0e7ff",
      primary: "#818cf8",
      muted: "#312e81",
    },
  },
  {
    name: "Slate",
    radius: "9999px",
    colors: {
      background: "#18181b",
      foreground: "#fafafa",
      primary: "#a1a1aa",
      muted: "#3f3f46",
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
              radius={t.radius}
              className="size-14"
            />
            <span className="text-xs text-muted-foreground">{t.name}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <ThemeSwatch colors={THEMES[0]!.colors} size="sm" />
        <span className="text-sm">Harbor</span>
        <ThemeSwatch colors={THEMES[0]!.colors} />
      </div>
    </div>
  );
}
