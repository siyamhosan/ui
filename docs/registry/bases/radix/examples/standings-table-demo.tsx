"use client";

import { useState } from "react";

import type { Outcome } from "@/registry/bases/radix/components/standings-table-logic";

import {
  type StandingsColumn,
  StandingsTable,
} from "@/registry/bases/radix/components/standings-table";

type Standing = {
  id: string;
  team: string;
  rank: number;
  played: number;
  wins: number;
  points: number;
  moved?: number;
  outcome?: Outcome;
};

const STANDINGS: Standing[] = [
  {
    id: "t1",
    team: "North Harbor",
    rank: 1,
    played: 6,
    wins: 4,
    points: 112,
    moved: 2,
    outcome: "advance",
  },
  {
    id: "t2",
    team: "Red Lantern",
    rank: 2,
    played: 6,
    wins: 3,
    points: 97,
    moved: 0,
    outcome: "advance",
  },
  {
    id: "t3",
    team: "Paper Tigers",
    rank: 3,
    played: 6,
    wins: 2,
    points: 88,
    moved: -1,
    outcome: "wildcard",
  },
  {
    id: "t4",
    team: "Low Tide",
    rank: 3,
    played: 6,
    wins: 2,
    points: 88,
    moved: 1,
    outcome: "wildcard",
  },
  {
    id: "t5",
    team: "Copper Hill",
    rank: 5,
    played: 6,
    wins: 1,
    points: 71,
    moved: -2,
    outcome: "out",
  },
];

const COLUMNS: StandingsColumn<Standing>[] = [
  { id: "team", header: "Team", sticky: true, render: (r) => r.team },
  { id: "played", header: "P", align: "end", value: (r) => r.played },
  { id: "wins", header: "W", align: "end", value: (r) => r.wins },
  {
    id: "points",
    header: "Points",
    align: "end",
    value: (r) => r.points,
    barMax: 120,
  },
];

export default function StandingsTableDemo() {
  const [resolved, setResolved] = useState<string | null>(null);

  return (
    <div className="w-full max-w-3xl">
      <StandingsTable
        caption="Group A standings after round 6"
        rows={STANDINGS}
        rowKey={(r) => r.id}
        rowLabel={(r) => r.team}
        rank={(r) => r.rank}
        columns={COLUMNS}
        movement={(r) => r.moved}
        outcome={(r) => r.outcome}
        cutLines={[
          { afterRank: 2, label: "Top 2 advance to the final" },
          { afterRank: 4, label: "Places 3 and 4 play the wild card" },
        ]}
        onResolveTie={(ids) => setResolved(ids.join(" vs "))}
        highlight={{ match: (r) => r.id === "t2", label: "Your team" }}
        density="compact"
        tiebreakNote="Ties are broken by wins, then head-to-head."
      />
      {resolved ? (
        <output className="mt-2 block text-xs text-muted-foreground">
          Resolve requested: {resolved}
        </output>
      ) : null}
    </div>
  );
}
