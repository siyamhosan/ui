import { ReadinessChecklist } from "@/registry/bases/radix/components/readiness-checklist";

export default function ReadinessChecklistDemo() {
  return (
    <ReadinessChecklist
      className="w-full max-w-lg"
      title="Launch checklist"
      readyText="Ready to go live"
      items={[
        {
          id: "window",
          state: "done",
          label: "Registration window configured",
          detail: "Opens 1 Mar, closes 15 Mar",
        },
        {
          id: "rules",
          state: "done",
          label: "Rules published",
        },
        {
          id: "teams",
          state: "warn",
          label: "Team count below target",
          detail: "28 of 32 teams registered",
          action: { label: "View teams", href: "#" },
        },
        {
          id: "venue",
          state: "blocked",
          label: "Venue not confirmed",
          detail: "Add a venue before publishing the schedule",
          action: { label: "Fix", ariaLabel: "Add a venue", onClick: () => {} },
        },
        {
          id: "stream",
          state: "pending",
          label: "Stream details added",
        },
        {
          id: "sponsors",
          state: "skipped",
          label: "Sponsor logos uploaded",
        },
      ]}
    />
  );
}
