"use client";

import { DownloadIcon, PrinterIcon } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { DetailLayout } from "@/registry/bases/radix/components/detail-layout";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";

const LINES = [
  { item: "Venue hire", qty: 2, total: "$1,200.00" },
  { item: "Catering", qty: 40, total: "$1,600.00" },
  { item: "Signage", qty: 6, total: "$180.00" },
];

export default function DetailLayoutDemo() {
  const [index, setIndex] = useState(3);
  const [tab, setTab] = useState("overview");
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-edge">
      <AppShell contained>
        <AppShell.Header
          start={<span className="text-sm font-medium">Billing</span>}
        />
        <AppShell.Main width="full">
          <DetailLayout
            noun="invoice"
            header={{
              title: "INV-1042",
              back: { href: "#invoices", label: "Invoices" },
              status: <StatusBadge tone="success" label="Paid" />,
              meta: ["Issued 4 Mar 2026", "Due 18 Mar 2026"],
              primary: {
                id: "download",
                label: "Download",
                icon: DownloadIcon,
              },
              actions: [{ id: "print", label: "Print", icon: PrinterIcon }],
              pager: {
                index,
                total: 40,
                label: "invoice",
                onPrev: () => setIndex((i) => Math.max(1, i - 1)),
                onNext: () => setIndex((i) => Math.min(40, i + 1)),
              },
            }}
          >
            <DetailLayout.Tabs
              label="Invoice sections"
              activeKey={tab}
              onNavigate={setTab}
              items={[
                { key: "overview", label: "Overview", href: "#overview" },
                {
                  key: "payments",
                  label: "Payments",
                  href: "#payments",
                  count: 1,
                },
                { key: "history", label: "History", href: "#history" },
              ]}
            />
            <DetailLayout.Main>
              <SectionCard id="items" title="Line items">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted-foreground">
                    <tr>
                      <th className="py-1 font-medium">Item</th>
                      <th className="py-1 font-medium">Qty</th>
                      <th className="py-1 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LINES.map((l) => (
                      <tr key={l.item} className="border-t border-edge">
                        <td className="py-2">{l.item}</td>
                        <td className="py-2 tabular-nums">{l.qty}</td>
                        <td className="py-2 text-right tabular-nums">
                          {l.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </SectionCard>
              <SectionCard id="payments" title="Payments">
                <p className="text-sm text-muted-foreground">
                  $2,980.00 received on 6 Mar 2026 by bank transfer.
                </p>
              </SectionCard>
              <SectionCard id="notes" title="Notes" empty="No notes yet." />
            </DetailLayout.Main>
            <DetailLayout.Aside label="Invoice details">
              <SectionCard id="customer" title="Customer">
                <p className="text-sm">Northwind Events</p>
                <p className="text-sm text-muted-foreground">
                  billing@example.com
                </p>
              </SectionCard>
              <SectionCard id="details" title="Details">
                <dl className="grid gap-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Currency</dt>
                    <dd>USD</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Terms</dt>
                    <dd>Net 14</dd>
                  </div>
                </dl>
              </SectionCard>
            </DetailLayout.Aside>
          </DetailLayout>
        </AppShell.Main>
      </AppShell>
    </div>
  );
}
