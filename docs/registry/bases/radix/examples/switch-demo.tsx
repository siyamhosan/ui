import { Label } from "@/registry/bases/radix/ui/label";
import { Switch } from "@/registry/bases/radix/ui/switch";

export default function SwitchDemo() {
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2">
        <Switch id="switch-public" defaultChecked />
        <Label htmlFor="switch-public">Public event page</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-reminders" size="sm" />
        <Label htmlFor="switch-reminders">Send reminders</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-locked" disabled />
        <Label htmlFor="switch-locked">Locked</Label>
      </div>
    </div>
  );
}
