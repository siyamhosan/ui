import { Label } from "@/registry/bases/radix/ui/label";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/registry/bases/radix/ui/native-select";

export default function NativeSelectDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      <div className="grid gap-2">
        <Label htmlFor="native-select-workspace">Workspace</Label>
        <NativeSelect id="native-select-workspace" defaultValue="">
          <NativeSelectOption value="" disabled>
            Select a workspace
          </NativeSelectOption>
          <NativeSelectOptGroup label="Operations">
            <NativeSelectOption value="deploys">Deploys</NativeSelectOption>
            <NativeSelectOption value="orders">Orders</NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Members">
            <NativeSelectOption value="admins">Admins</NativeSelectOption>
            <NativeSelectOption value="guests">Guests</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>
      </div>
      <NativeSelect size="sm" aria-label="Period" defaultValue="week">
        <NativeSelectOption value="day">Day</NativeSelectOption>
        <NativeSelectOption value="week">Week</NativeSelectOption>
        <NativeSelectOption value="month">Month</NativeSelectOption>
      </NativeSelect>
      <NativeSelect disabled aria-label="Region">
        <NativeSelectOption>Europe</NativeSelectOption>
      </NativeSelect>
    </div>
  );
}
