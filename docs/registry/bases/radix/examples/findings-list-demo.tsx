import {
  type Finding,
  FindingsList,
} from "@/registry/bases/radix/components/findings-list";
import { Button } from "@/registry/bases/radix/ui/button";

const FINDINGS: Finding[] = [
  {
    id: "1",
    severity: "info",
    message: "Logo is small",
    detail: "64 px wide. 256 px or more looks sharper.",
  },
  {
    id: "2",
    severity: "error",
    message: "Image is missing alt text",
    action: (
      <Button size="sm" variant="outline">
        Fix
      </Button>
    ),
  },
  {
    id: "3",
    severity: "warning",
    message: "Page title is longer than 60 characters",
  },
  { id: "4", severity: "warning", message: "Contact email not verified" },
  { id: "5", severity: "info", message: "No meta description" },
  { id: "6", severity: "info", message: "Favicon uses a low-resolution PNG" },
];

export default function FindingsListDemo() {
  return (
    <FindingsList
      className="w-full max-w-xl"
      items={FINDINGS}
      maxVisible={4}
      label="review findings"
    />
  );
}
