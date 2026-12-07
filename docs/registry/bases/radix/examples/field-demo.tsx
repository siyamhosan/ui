import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/bases/radix/ui/field";
import { Input } from "@/registry/bases/radix/ui/input";

export default function FieldDemo() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Event details</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="field-name">Name</FieldLabel>
          <Input id="field-name" defaultValue="Spring meetup" />
          <FieldDescription>Shown on the registration page.</FieldDescription>
        </Field>
        <Field data-invalid="true">
          <FieldLabel htmlFor="field-capacity">Capacity</FieldLabel>
          <Input id="field-capacity" defaultValue="-5" aria-invalid />
          <FieldError errors={[{ message: "Capacity must be at least 1." }]} />
        </Field>
        <Field orientation="horizontal">
          <Checkbox id="field-waitlist" defaultChecked />
          <FieldContent>
            <FieldLabel htmlFor="field-waitlist">Enable waitlist</FieldLabel>
            <FieldDescription>
              Extra sign-ups queue once the event is full.
            </FieldDescription>
          </FieldContent>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
