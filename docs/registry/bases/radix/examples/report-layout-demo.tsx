"use client";

import { DownloadIcon } from "lucide-react";
import { useState } from "react";

import { FilterSelect } from "@/registry/bases/radix/components/filter-bar";
import { ReportLayout } from "@/registry/bases/radix/components/report-layout";
import {
  type ResponsiveColumn,
  ResponsiveTable,
} from "@/registry/bases/radix/components/responsive-table";
import { StatTile } from "@/registry/bases/radix/components/stat-tile";
import { proportional } from "@/registry/bases/radix/components/table-columns";
import { Label } from "@/registry/bases/radix/ui/label";
import { Switch } from "@/registry/bases/radix/ui/switch";

type Invoice = {
  id: string;
  vendor: string;
  team: string;
  amount: string;
};

const INVOICES: Invoice[] = [
  {
    id: "INV-2041",
    vendor: "Northwind Supplies",
    team: "Platform",
    amount: "4,200.00",
  },
  {
    id: "INV-2042",
    vendor: "Harbor Cloud",
    team: "Platform",
    amount: "9,860.50",
  },
  { id: "INV-2043", vendor: "Lumen Studio", team: "Brand", amount: "3,150.00" },
  { id: "INV-2044", vendor: "Fieldwork Co", team: "Care", amount: "1,980.25" },
];

const COLUMNS: ResponsiveColumn<Invoice>[] = [
  { key: "id", header: "Invoice", width: proportional(2), mobile: "title" },
  {
    key: "vendor",
    header: "Vendor",
    width: proportional(3),
    mobile: "subtitle",
  },
  { key: "team", header: "Team", width: proportional(2) },
  {
    key: "amount",
    header: "Amount",
    width: proportional(2),
    align: "end",
    numeric: true,
  },
];

const TEAMS = [
  ["Platform", "14,060"],
  ["Brand", "3,150"],
  ["Care", "1,980"],
  ["Admin", "820"],
  ["Data", "2,410"],
] as const;

export default function ReportLayoutDemo() {
  const [period, setPeriod] = useState("2026-10");
  const [preview, setPreview] = useState(false);

  return (
    <div className="grid w-full gap-3">
      <div className="flex items-center gap-2">
        <Switch
          id="report-print-preview"
          checked={preview}
          onCheckedChange={setPreview}
        />
        <Label htmlFor="report-print-preview">Preview print</Label>
      </div>
      <div className="h-[460px] overflow-auto rounded-lg border border-edge">
        <ReportLayout
          title="Project cost report"
          entity="Project Atlas"
          period="1 Oct - 31 Oct 2026"
          generatedAt="2026-12-06T10:42:00"
          printPreview={preview}
          exportActions={[
            { id: "csv", label: "Export CSV", icon: DownloadIcon },
          ]}
          header={{ description: "Spend by team and invoice." }}
          width="wide"
        >
          <ReportLayout.Controls summary="Period: October 2026">
            <FilterSelect
              label="Period"
              allLabel="October 2026"
              value={period === "2026-10" ? "" : period}
              onValueChange={(v) => setPeriod(v || "2026-10")}
              options={[
                { value: "2026-09", label: "September 2026" },
                { value: "2026-08", label: "August 2026" },
              ]}
            />
          </ReportLayout.Controls>
          <ReportLayout.Section
            id="totals"
            title="Totals"
            columns={{ base: 1, sm: 3, print: 3 }}
          >
            <StatTile label="Spend" value="22,420" unit="USD" />
            <StatTile label="Budget" value="25,000" unit="USD" />
            <StatTile
              label="Remaining"
              value="2,580"
              unit="USD"
              delta={{ label: "10%", direction: "down", good: false }}
            />
          </ReportLayout.Section>
          <ReportLayout.Section
            id="teams"
            title="Spend by team"
            columns={{ base: 2, md: 5, print: 5 }}
          >
            {TEAMS.map(([team, amount]) => (
              <StatTile key={team} compact label={team} value={amount} />
            ))}
          </ReportLayout.Section>
          <ReportLayout.Section id="invoices" title="Invoices">
            <ResponsiveTable
              caption="Invoices, October 2026"
              data={INVOICES}
              columns={COLUMNS}
              idKey="id"
            />
          </ReportLayout.Section>
          <ReportLayout.Footnotes>
            <ol className="grid gap-1">
              <li id="fn-1">Amounts are in US dollars and exclude tax.</li>
            </ol>
          </ReportLayout.Footnotes>
        </ReportLayout>
      </div>
    </div>
  );
}
