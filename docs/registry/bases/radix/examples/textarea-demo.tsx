import { Label } from "@/registry/bases/radix/ui/label";
import { Textarea } from "@/registry/bases/radix/ui/textarea";

export default function TextareaDemo() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor="textarea-notes">Notes</Label>
        <Textarea
          id="textarea-notes"
          placeholder="Add notes for the project team."
        />
      </div>
      <Textarea aria-label="Invalid" aria-invalid defaultValue="Too vague." />
      <Textarea aria-label="Disabled" disabled placeholder="Disabled" />
    </div>
  );
}
