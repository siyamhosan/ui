import { ThemeModeToggle } from "@/registry/bases/radix/components/theme-mode-toggle";

export default function ThemeModeToggleDemo() {
  return (
    <div className="flex h-12 w-full max-w-sm items-center justify-between rounded-lg border bg-card px-3 text-card-foreground">
      <span className="text-sm font-medium">Appearance</span>
      <ThemeModeToggle />
    </div>
  );
}
