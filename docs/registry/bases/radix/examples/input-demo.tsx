import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function InputDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="input-name">Event name</Label>
        <Input id="input-name" placeholder="Spring meetup" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="input-email">Contact email</Label>
        <Input
          id="input-email"
          type="email"
          aria-invalid
          defaultValue="team@"
        />
      </div>
      <Input disabled aria-label="Disabled field" placeholder="Disabled" />
      <Input type="file" aria-label="Cover image" />
    </div>
  );
}
