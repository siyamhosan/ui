import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function LabelDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="label-name">Team name</Label>
        <Input id="label-name" placeholder="Night Owls" />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="label-terms" />
        <Label htmlFor="label-terms">Accept the event rules</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="label-photos" className="peer" disabled />
        <Label htmlFor="label-photos">Allow event photos</Label>
      </div>
    </div>
  );
}
