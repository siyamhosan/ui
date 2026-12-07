"use client";

import {
  ColumnPicker,
  useColumnVisibility,
} from "@/registry/bases/radix/components/column-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

const CHOICES = [
  { key: "name", label: "Name", locked: true },
  { key: "city", label: "City" },
  { key: "members", label: "Members" },
  { key: "created", label: "Created", hidden: true },
];

const COLUMNS = [
  { key: "name", header: "Name" },
  { key: "city", header: "City" },
  { key: "members", header: "Members" },
  { key: "created", header: "Created" },
];

const ROWS = [
  { name: "Atlas", city: "Dhaka", members: "12", created: "12 Jan" },
  { name: "Beacon", city: "Sylhet", members: "9", created: "3 Feb" },
  { name: "Cobalt", city: "Khulna", members: "14", created: "21 Feb" },
];

export default function ColumnPickerDemo() {
  const visibility = useColumnVisibility("projects-table", CHOICES);
  const columns = visibility.pick(COLUMNS);
  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex justify-end">
        <ColumnPicker choices={CHOICES} visibility={visibility} />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c.key}>{c.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((row) => (
            <TableRow key={row.name}>
              {columns.map((c) => (
                <TableCell key={c.key}>
                  {row[c.key as keyof typeof row]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
