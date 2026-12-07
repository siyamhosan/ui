import { Kbd, KbdGroup } from "@/registry/bases/radix/ui/kbd";

export default function KbdDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-sm text-muted-foreground">
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <p>
        Press <Kbd>Esc</Kbd> to close.
      </p>
    </div>
  );
}
