import { DangerZone } from "@/registry/bases/radix/components/danger-zone";

export default function DangerZoneDemo() {
  return (
    <DangerZone
      className="w-full max-w-xl"
      description="These affect everyone in the project."
      actions={[
        {
          id: "archive",
          title: "Archive project",
          description: "Hides it from members. You can restore it later.",
          label: "Archive",
          disabledReason: "Stop the 3 running jobs first.",
          confirm: {
            title: "Archive Website?",
            description: "Members will no longer see it.",
            confirmLabel: "Archive",
          },
          onConfirm: () => {},
        },
        {
          id: "delete",
          title: "Delete project",
          description: "Permanently removes its files, settings and history.",
          label: "Delete project",
          confirm: {
            title: "Delete Website?",
            description: "This cannot be undone.",
            confirmLabel: "Delete forever",
            confirmPhrase: "website",
          },
          onConfirm: () => {},
        },
      ]}
    />
  );
}
