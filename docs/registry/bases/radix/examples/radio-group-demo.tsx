import { Label } from "@/registry/bases/radix/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/registry/bases/radix/ui/radio-group";

const options = [
  { value: "all", label: "All attendees" },
  { value: "speakers", label: "Speakers only" },
  { value: "team", label: "Team members only" },
];

export default function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="all" aria-label="Audience">
      {options.map((option) => (
        <div key={option.value} className="flex items-center gap-2">
          <RadioGroupItem
            value={option.value}
            id={`radio-group-${option.value}`}
            className="peer"
          />
          <Label htmlFor={`radio-group-${option.value}`}>{option.label}</Label>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <RadioGroupItem
          value="sponsors"
          id="radio-group-sponsors"
          className="peer"
          disabled
        />
        <Label htmlFor="radio-group-sponsors">Sponsors only</Label>
      </div>
    </RadioGroup>
  );
}
