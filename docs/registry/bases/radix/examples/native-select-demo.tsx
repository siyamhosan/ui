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
        <Label htmlFor="native-select-team">Team</Label>
        <NativeSelect id="native-select-team" defaultValue="">
          <NativeSelectOption value="" disabled>
            Select a team
          </NativeSelectOption>
          <NativeSelectOptGroup label="Operations">
            <NativeSelectOption value="logistics">Logistics</NativeSelectOption>
            <NativeSelectOption value="venues">Venues</NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Programme">
            <NativeSelectOption value="speakers">Speakers</NativeSelectOption>
            <NativeSelectOption value="sponsors">Sponsors</NativeSelectOption>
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
