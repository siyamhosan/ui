"use client";

import { useState } from "react";

import {
  type ImportFilter,
  ImportReviewTable,
  type ImportRow,
} from "@/registry/bases/radix/components/import-review-table";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";

type Team = { team: string; tag: string };

function check(id: string, raw: Team): ImportRow<Team> {
  if (!/^[A-Z]{2,4}$/.test(raw.tag))
    return {
      id,
      raw,
      status: "error",
      messages: ["Tag must be 2 to 4 capital letters."],
    };
  if (raw.team === "Red Foxes" && id !== "r1")
    return {
      id,
      raw,
      status: "warning",
      messages: ["A team with this name already exists. It will be updated."],
    };
  return { id, raw, status: "ok" };
}

const ROWS: ImportRow<Team>[] = [
  check("r1", { team: "Red Foxes", tag: "RFX" }),
  check("r2", { team: "Night Owls", tag: "owls1" }),
  check("r3", { team: "Sky Divers", tag: "SKY" }),
  check("r4", { team: "Red Foxes", tag: "RED" }),
  { id: "r5", raw: { team: "Old Guard", tag: "OG" }, status: "skipped" },
];

function RowFix({
  initial,
  onSave,
  onCancel,
}: {
  initial: Team;
  onSave(next: Team): void;
  onCancel(): void;
}) {
  const [team, setTeam] = useState(initial.team);
  const [tag, setTag] = useState(initial.tag);
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ team: team.trim(), tag: tag.trim() });
      }}
    >
      <Input
        aria-label="Team"
        value={team}
        onChange={(e) => setTeam(e.target.value)}
        className="h-8 w-44"
      />
      <Input
        aria-label="Tag"
        value={tag}
        onChange={(e) => setTag(e.target.value)}
        className="h-8 w-24"
      />
      <Button type="submit" size="sm">
        Save
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}

export default function ImportReviewTableDemo() {
  const [rows, setRows] = useState(ROWS);
  const [filter, setFilter] = useState<ImportFilter>("all");

  const replace = (
    ids: string[],
    next: (row: ImportRow<Team>) => ImportRow<Team>,
  ) => setRows((rs) => rs.map((r) => (ids.includes(r.id) ? next(r) : r)));
  const skip = (ids: string[]) =>
    replace(ids, (r) => ({ ...r, status: "skipped", messages: undefined }));

  return (
    <div className="w-full">
      <ImportReviewTable
        rows={rows}
        filter={filter}
        onFilterChange={setFilter}
        columns={[
          { id: "team", header: "Team", cell: (r) => r?.team },
          { id: "tag", header: "Tag", cell: (r) => r?.tag },
        ]}
        onSkip={(id) => skip([id])}
        onSkipMany={skip}
        onRestore={(id) =>
          replace([id], (r) => (r.raw ? check(r.id, r.raw) : r))
        }
        renderFix={(row, done) => (
          <RowFix
            initial={row.raw ?? { team: "", tag: "" }}
            onCancel={done}
            onSave={(next) => {
              replace([row.id], (r) => check(r.id, next));
              done();
            }}
          />
        )}
      />
    </div>
  );
}
