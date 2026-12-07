"use client";

import { useMemo, useState } from "react";

import { FilterSelect } from "@/registry/bases/radix/components/filter-bar";
import { ReportLayout } from "@/registry/bases/radix/components/report-layout";
import {
  type ResponsiveColumn,
  ResponsiveTable,
} from "@/registry/bases/radix/components/responsive-table";
import { proportional } from "@/registry/bases/radix/components/table-columns";

type Row = { id: string; rank: number; member: string; closed: number };

const DATA: Record<string, Row[]> = {
  "30": [
    { id: "a", rank: 1, member: "Ana Silva", closed: 42 },
    { id: "b", rank: 2, member: "Ben Okafor", closed: 37 },
    { id: "c", rank: 3, member: "Cleo Marsh", closed: 29 },
    { id: "d", rank: 4, member: "Eli Novak", closed: 18 },
  ],
  "7": [
    { id: "b", rank: 1, member: "Ben Okafor", closed: 11 },
    { id: "a", rank: 2, member: "Ana Silva", closed: 9 },
    { id: "c", rank: 3, member: "Cleo Marsh", closed: 4 },
  ],
};

const COLUMNS: ResponsiveColumn<Row>[] = [
  { key: "rank", header: "Rank", width: proportional(1), numeric: true },
  { key: "member", header: "Member", width: proportional(4), mobile: "title" },
  {
    key: "closed",
    header: "Tasks closed",
    width: proportional(2),
    align: "end",
    numeric: true,
  },
];

export default function ReportLayoutLeaderboardDemo() {
  const [days, setDays] = useState("30");
  const rows = useMemo(() => DATA[days] ?? [], [days]);
  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge">
      <ReportLayout
        title="Member leaderboard"
        period={`Last ${days} days`}
        generatedAt="2026-12-06T10:42:00"
        width="form"
        printable={false}
      >
        <ReportLayout.Controls summary={`Window: last ${days} days`}>
          <FilterSelect
            label="Window"
            allLabel="Last 30 days"
            value={days === "30" ? "" : days}
            onValueChange={(v) => setDays(v || "30")}
            options={[{ value: "7", label: "Last 7 days" }]}
          />
        </ReportLayout.Controls>
        <ReportLayout.Section
          id="ranking"
          title="Tasks closed"
          state={rows.length ? "ready" : "empty"}
        >
          <ResponsiveTable
            caption="Tasks closed per member"
            data={rows}
            columns={COLUMNS}
            idKey="id"
          />
        </ReportLayout.Section>
      </ReportLayout>
    </div>
  );
}
