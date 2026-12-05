"use client";

import { useState } from "react";

import {
  type ActiveFilter,
  ActiveFilters,
  FilterBar,
  FilterMultiSelect,
  FilterSearch,
  FilterSelect,
} from "@/registry/bases/radix/components/filter-bar";
import { Button } from "@/registry/bases/radix/ui/button";

const STATUS = [
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

const GAMES = [
  { value: "chess", label: "Chess" },
  { value: "darts", label: "Darts" },
  { value: "trivia", label: "Trivia" },
];

const REGISTRATIONS = [
  { id: "1", team: "Night Owls", game: "chess", status: "approved" },
  { id: "2", team: "Red Foxes", game: "darts", status: "pending" },
  { id: "3", team: "Blue Herons", game: "trivia", status: "approved" },
  { id: "4", team: "Iron Wolves", game: "chess", status: "rejected" },
  { id: "5", team: "Silver Hawks", game: "darts", status: "approved" },
];

const label = (options: typeof STATUS, value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

export default function FilterBarDemo() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [games, setGames] = useState<string[]>([]);

  const rows = REGISTRATIONS.filter(
    (row) =>
      row.team.toLowerCase().includes(q.toLowerCase()) &&
      (!status || row.status === status) &&
      (games.length === 0 || games.includes(row.game)),
  );

  const chips: ActiveFilter[] = [
    ...(q ? [{ key: "q", label: "Search", value: q }] : []),
    ...(status
      ? [{ key: "status", label: "Status", value: label(STATUS, status) }]
      : []),
    ...games.map((game) => ({
      key: `game:${game}`,
      label: "Game",
      value: label(GAMES, game),
    })),
  ];

  const remove = (key: string) => {
    if (key === "q") setQ("");
    else if (key === "status") setStatus("");
    else setGames(games.filter((game) => `game:${game}` !== key));
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <FilterBar>
        <FilterSearch
          value={q}
          onValueChange={setQ}
          placeholder="Search teams"
        />
        <FilterSelect
          label="Status"
          value={status}
          onValueChange={setStatus}
          options={STATUS}
          allLabel="All statuses"
        />
        <FilterMultiSelect
          label="Game"
          value={games}
          onValueChange={setGames}
          options={GAMES}
        />
      </FilterBar>
      <ActiveFilters
        filters={chips}
        onRemove={remove}
        onClearAll={() => {
          setQ("");
          setStatus("");
          setGames([]);
        }}
        resultCount={rows.length}
        resultLabel="registrations"
        actions={
          <Button variant="outline" size="xs">
            Save view
          </Button>
        }
      />
      <ul className="divide-y rounded-lg border text-sm">
        {rows.length === 0 ? (
          <li className="p-3 text-muted-foreground">No registrations match.</li>
        ) : (
          rows.map((row) => (
            <li key={row.id} className="flex justify-between gap-2 px-3 py-2">
              <span className="font-medium">{row.team}</span>
              <span className="text-muted-foreground">
                {label(GAMES, row.game)} · {label(STATUS, row.status)}
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
