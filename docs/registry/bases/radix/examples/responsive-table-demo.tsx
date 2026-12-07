"use client";

import { useMemo, useState } from "react";

import { ActionMenu } from "@/registry/bases/radix/components/action-menu";
import {
  type ResponsiveColumn,
  ResponsiveTable,
} from "@/registry/bases/radix/components/responsive-table";
import { compareBy } from "@/registry/bases/radix/components/sort-control-logic";
import { proportional } from "@/registry/bases/radix/components/table-columns";
import { Badge } from "@/registry/bases/radix/ui/badge";

type Invoice = {
  id: string;
  number: string;
  customer: string;
  status: "paid" | "due" | "late";
  amount: number;
  dueDate: string;
};

const INVOICES: Invoice[] = [
  {
    id: "i1",
    number: "INV-1001",
    customer: "Northwind",
    status: "paid",
    amount: 1250,
    dueDate: "2025-02-01",
  },
  {
    id: "i2",
    number: "INV-1002",
    customer: "Fabrikam",
    status: "due",
    amount: 480.5,
    dueDate: "2025-03-14",
  },
  {
    id: "i3",
    number: "INV-1003",
    customer: "Contoso",
    status: "late",
    amount: 3200,
    dueDate: "2025-01-20",
  },
  {
    id: "i4",
    number: "INV-1004",
    customer: "Globex",
    status: "due",
    amount: 95,
    dueDate: "2025-03-30",
  },
  {
    id: "i5",
    number: "INV-1005",
    customer: "Initech",
    status: "paid",
    amount: 760,
    dueDate: "2025-02-18",
  },
];

const TONE = { paid: "success", due: "warning", late: "danger" } as const;
const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const COLUMNS: ResponsiveColumn<Invoice>[] = [
  {
    key: "number",
    header: "Invoice",
    sortable: true,
    width: proportional(2),
    mobile: "title",
  },
  {
    key: "customer",
    header: "Customer",
    sortable: true,
    width: proportional(3),
    mobile: "subtitle",
  },
  {
    key: "status",
    header: "Status",
    width: proportional(2),
    mobile: "badge",
    renderCell: (r) => <Badge variant={TONE[r.status]}>{r.status}</Badge>,
  },
  {
    key: "dueDate",
    header: "Due",
    sortable: true,
    width: proportional(2),
    mobile: "meta",
  },
  {
    key: "amount",
    header: "Amount",
    sortable: true,
    align: "end",
    width: proportional(2),
    mobile: "trailing",
    renderCell: (r) => money(r.amount),
  },
];

export default function ResponsiveTableDemo() {
  const [sort, setSort] = useState("number");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const rows = useMemo(() => {
    const cmp = compareBy(sort === "amount" ? "number" : "text", order);
    return [...INVOICES].sort((a, b) =>
      cmp(a[sort as keyof Invoice], b[sort as keyof Invoice]),
    );
  }, [sort, order]);

  return (
    <div className="w-full max-w-2xl">
      <ResponsiveTable
        caption="Invoices"
        data={rows}
        columns={COLUMNS}
        idKey="id"
        rowLabel={(r) => r.number}
        sort={sort}
        order={order}
        onSortChange={(key, direction) => {
          setSort(key);
          setOrder(direction);
        }}
        rowActions={(r) => (
          <ActionMenu
            label={`Actions for ${r.number}`}
            groups={[
              [
                { id: "open", label: "Open", onSelect: () => {} },
                { id: "send", label: "Send reminder", onSelect: () => {} },
              ],
            ]}
          />
        )}
      />
    </div>
  );
}
