import { ChangeDiff } from "@/registry/bases/radix/components/change-diff";

const before = {
  status: "scheduled",
  startsAt: "2026-05-12 16:00",
  slot: { court: "Court 2", referee: "J. Park" },
  homeTeam: "Bravo United",
  awayTeam: "Delta Five",
  notes: "Bring both kits",
};

const after = {
  status: "scheduled",
  startsAt: "2026-05-13 18:30",
  slot: { court: "Court 1", referee: "J. Park" },
  homeTeam: "Bravo United",
  awayTeam: "Delta Five",
  broadcast: true,
};

export default function ChangeDiffDemo() {
  return (
    <ChangeDiff
      className="w-full max-w-xl"
      before={before}
      after={after}
      labels={{
        status: "Status",
        startsAt: "Start time",
        "slot.court": "Court",
        "slot.referee": "Referee",
        homeTeam: "Home",
        awayTeam: "Away",
        notes: "Notes",
        broadcast: "Broadcast",
      }}
    />
  );
}
