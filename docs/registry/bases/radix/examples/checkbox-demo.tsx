import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Label } from "@/registry/bases/radix/ui/label";

export default function CheckboxDemo() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Checkbox id="checkbox-updates" defaultChecked />
        <Label htmlFor="checkbox-updates">Email me event updates</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="checkbox-digest" />
        <Label htmlFor="checkbox-digest">Send a weekly digest</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="checkbox-partial" checked="indeterminate" />
        <Label htmlFor="checkbox-partial">Some reminders on</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="checkbox-disabled" disabled />
        <Label htmlFor="checkbox-disabled">Disabled</Label>
      </div>
    </div>
  );
}
