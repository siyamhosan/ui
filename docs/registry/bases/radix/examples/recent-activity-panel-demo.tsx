import { RecentActivityPanel } from "@/registry/bases/radix/components/recent-activity-panel";

const now = new Date("2026-03-14T12:00:00Z");

export default function RecentActivityPanelDemo() {
  return (
    <RecentActivityPanel
      className="w-full max-w-md"
      now={now}
      viewAllHref="#"
      tabs={[
        {
          id: "registrations",
          label: "Registrations",
          items: [
            {
              id: "1",
              label: "Orbit Gaming",
              kind: "Registration",
              actor: "Maya Okafor",
              href: "#",
              at: "2026-03-14T11:40:00Z",
            },
            {
              id: "2",
              label: "Bravo United",
              kind: "Registration",
              actor: "Jonas Lind",
              href: "#",
              at: "2026-03-14T09:05:00Z",
            },
            {
              id: "3",
              label: "Echo Rising",
              kind: "Registration",
              actor: "Priya Nair",
              href: "#",
              at: "2026-03-12T16:30:00Z",
            },
          ],
        },
        {
          id: "comments",
          label: "Comments",
          items: [],
        },
      ]}
    />
  );
}
