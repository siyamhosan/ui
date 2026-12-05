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
    message: "Captain is missing",
    detail: "Every team needs a captain before check-in.",
    action: (
      <Button size="sm" variant="outline">
        Assign
      </Button>
    ),
  },
  {
    id: "3",
    severity: "warning",
    message: "Roster has 4 players",
    detail: "The format needs at least 5.",
  },
  { id: "4", severity: "warning", message: "Contact email not verified" },
  { id: "5", severity: "info", message: "Team has no description" },
  { id: "6", severity: "info", message: "No social links added" },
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
