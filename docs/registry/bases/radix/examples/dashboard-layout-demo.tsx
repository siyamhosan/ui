"use client";

import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { BreakdownList } from "@/registry/bases/radix/components/breakdown-list";
import { DashboardLayout } from "@/registry/bases/radix/components/dashboard-layout";
import { Sparkline } from "@/registry/bases/radix/components/sparkline";
import { StatTile } from "@/registry/bases/radix/components/stat-tile";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

const BURNDOWN = [48, 46, 45, 41, 40, 36, 33, 31, 27, 24, 20, 18, 12, 9];

const WORKLOAD = [
  { id: "design", label: "Design", value: 14 },
  { id: "platform", label: "Platform", value: 22 },
  { id: "growth", label: "Growth", value: 9 },
  { id: "support", label: "Support", value: 6 },
];

const INVOICES = [
  { id: "INV-1042", client: "Northwind", amount: "$4,200", status: "Paid" },
  { id: "INV-1043", client: "Fabrikam", amount: "$1,850", status: "Due" },
  { id: "INV-1044", client: "Contoso", amount: "$7,300", status: "Paid" },
  { id: "INV-1045", client: "Tailspin", amount: "$960", status: "Overdue" },
];

export default function DashboardLayoutDemo() {
  const [updatedAt, setUpdatedAt] = useState(() => Date.now() - 120_000);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState("30d");
  const [team, setTeam] = useState("all");

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setUpdatedAt(Date.now());
    }, 900);
  };

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border">
      <AppShell contained>
        <AppShell.Header
          start={
            <span className="px-1 text-sm font-semibold">Acme Studio</span>
          }
        />
        <AppShell.Main title="Project overview">
          <DashboardLayout
            hasData
            header={{
              title: "Project overview",
              description: "Progress, workload and billing across the studio.",
              updatedAt,
              onRefresh: refresh,
              refreshing,
            }}
            period={
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger aria-label="Period" className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            }
            filters={
              <Select value={team} onValueChange={setTeam}>
                <SelectTrigger aria-label="Team" className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All teams</SelectItem>
                  <SelectItem value="design">Design</SelectItem>
                  <SelectItem value="platform">Platform</SelectItem>
                </SelectContent>
              </Select>
            }
          >
            <DashboardLayout.Kpis>
              <StatTile
                label="Open tasks"
                value="48"
                delta={{ label: "6", direction: "down", good: true }}
              />
              <StatTile label="Overdue" value="5" tone="warning" />
              <StatTile label="Members" value="17" />
              <StatTile label="Budget used" value="62" unit="%" />
            </DashboardLayout.Kpis>
            <DashboardLayout.Section id="progress" title="Progress">
              <DashboardLayout.Widget
                span={8}
                title="Burndown"
                description="Open tasks per day."
              >
                <Sparkline
                  values={BURNDOWN}
                  tone="info"
                  unit="tasks"
                  width={520}
                  height={120}
                  className="max-w-full"
                />
              </DashboardLayout.Widget>
              <DashboardLayout.Widget span={4} title="Team workload">
                <BreakdownList items={WORKLOAD} showShare />
              </DashboardLayout.Widget>
            </DashboardLayout.Section>
            <DashboardLayout.Section id="billing" title="Billing">
              <DashboardLayout.Widget title="Recent invoices">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {INVOICES.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.id}</TableCell>
                        <TableCell>{row.client}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.amount}
                        </TableCell>
                        <TableCell>{row.status}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </DashboardLayout.Widget>
            </DashboardLayout.Section>
          </DashboardLayout>
        </AppShell.Main>
      </AppShell>
    </div>
  );
}
