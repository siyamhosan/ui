import { PlayersCanSee } from "@/registry/bases/radix/components/players-can-see";

export default function PlayersCanSeeDemo() {
  return (
    <PlayersCanSee
      className="w-full max-w-lg"
      description="This is what teams see on the event page right now."
      lines={[
        {
          id: "a",
          label: "Group A: match results",
          state: "visible",
          detail: "Visible since 2 Nov, 09:00",
        },
        {
          id: "b",
          label: "Group B: match results",
          state: "scheduled",
          detail: "Shown from 4 Nov, 18:00",
        },
        {
          id: "c",
          label: "Final standings",
          state: "hidden",
          detail: "Held back until the final is confirmed",
        },
      ]}
    />
  );
}
