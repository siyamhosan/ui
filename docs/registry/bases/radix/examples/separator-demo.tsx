import { Separator } from "@/registry/bases/radix/ui/separator";

export default function SeparatorDemo() {
  return (
    <div className="w-full max-w-sm">
      <div className="grid gap-1">
        <h4 className="text-sm leading-none font-medium">Spring Summit</h4>
        <p className="text-sm text-muted-foreground">
          Two days of talks and workshops.
        </p>
      </div>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-4 text-sm">
        <span>Agenda</span>
        <Separator orientation="vertical" />
        <span>Speakers</span>
        <Separator orientation="vertical" />
        <span>Venue</span>
      </div>
    </div>
  );
}
