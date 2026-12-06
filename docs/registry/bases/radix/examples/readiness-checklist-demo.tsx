import { ReadinessChecklist } from "@/registry/bases/radix/components/readiness-checklist";

export default function ReadinessChecklistDemo() {
  return (
    <ReadinessChecklist
      className="w-full max-w-lg"
      title="Launch checklist"
      readyText="Ready to launch"
      items={[
        { id: "email", state: "done", label: "Verify email" },
        {
          id: "team",
          state: "warn",
          label: "Invite teammates",
          detail: "2 of 5 seats filled",
          action: { label: "Invite", href: "#" },
        },
        {
          id: "billing",
          state: "blocked",
          label: "Add payment method",
          detail: "Add a payment method before launching",
          action: {
            label: "Fix",
            ariaLabel: "Add a payment method",
            onClick: () => {},
          },
        },
        { id: "domain", state: "pending", label: "Connect a domain" },
        { id: "sample", state: "skipped", label: "Import sample data" },
      ]}
    />
  );
}
