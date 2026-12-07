"use client";

import { ArchiveIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { FilterSelect } from "@/registry/bases/radix/components/filter-bar";
import { ListLayout } from "@/registry/bases/radix/components/list-layout";
import { PaginationBar } from "@/registry/bases/radix/components/pagination-bar";
import {
  type ResponsiveColumn,
  ResponsiveTable,
} from "@/registry/bases/radix/components/responsive-table";
import {
  StatStrip,
  StatTile,
} from "@/registry/bases/radix/components/stat-tile";
import { proportional } from "@/registry/bases/radix/components/table-columns";
import { Badge } from "@/registry/bases/radix/ui/badge";
import { Input } from "@/registry/bases/radix/ui/input";

type Invoice = {
  id: string;
  number: string;
  customer: string;
  status: "paid" | "unpaid" | "overdue";
  amount: number;
};

const CUSTOMERS = ["Northwind", "Fabrikam", "Contoso", "Globex", "Initech"];
const STATUSES = ["paid", "unpaid", "overdue"] as const;
const INVOICES: Invoice[] = Array.from({ length: 24 }, (_, i) => ({
  id: `i${i + 1}`,
  number: `INV-${1001 + i}`,
  customer: CUSTOMERS[i % CUSTOMERS.length] as string,
  status: STATUSES[(i * 7) % 3] as Invoice["status"],
  amount: 90 + ((i * 337) % 3100),
}));

const TONE = { paid: "success", unpaid: "warning", overdue: "danger" } as const;
const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const COLUMNS: ResponsiveColumn<Invoice>[] = [
  { key: "number", header: "Invoice", width: proportional(2), mobile: "title" },
  {
    key: "customer",
    header: "Customer",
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
    key: "amount",
    header: "Amount",
    align: "end",
    width: proportional(2),
    mobile: "trailing",
    renderCell: (r) => money(r.amount),
  },
];

const PAGE_SIZE = 6;

export default function ListLayoutDemo() {
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const [customer, setCustomer] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const rows = useMemo(
    () =>
      INVOICES.filter(
        (r) =>
          (view === "all" || r.status === view) &&
          (!customer || r.customer === customer) &&
          r.number.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [view, customer, query],
  );
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filterCount = Number(Boolean(query)) + Number(Boolean(customer));
  const count = (s: Invoice["status"]) =>
    INVOICES.filter((r) => r.status === s).length;
  const reset = () => {
    setQuery("");
    setCustomer("");
    setView("all");
    setPage(1);
  };
  const tile = (key: string, label: string, value: number) => (
    <StatTile
      variant="strip"
      compact
      label={label}
      value={value}
      active={view === key}
      onClick={() => {
        setView(view === key ? "all" : key);
        setPage(1);
      }}
    />
  );

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge bg-background">
      <ListLayout
        label="invoices"
        count={pageRows.length}
        filtered={view !== "all" || filterCount > 0}
        activeFilterCount={filterCount + (view === "all" ? 0 : 1)}
        onClearFilters={reset}
        states={{
          empty: {
            title: "No invoices yet",
            description: "Create one to get paid.",
          },
        }}
      >
        <ListLayout.Header
          title="Invoices"
          description="Everything billed to customers."
          primary={{
            id: "create",
            label: "Create invoice",
            icon: PlusIcon,
            onSelect: () => {},
          }}
        />
        <ListLayout.Views
          activeKey={view}
          onNavigate={(key) => {
            setView(key);
            setPage(1);
          }}
          items={[
            { key: "all", label: "All", href: "#all", count: INVOICES.length },
            {
              key: "unpaid",
              label: "Unpaid",
              href: "#unpaid",
              count: count("unpaid"),
            },
            {
              key: "overdue",
              label: "Overdue",
              href: "#overdue",
              count: count("overdue"),
              countTone: "error",
            },
          ]}
        />
        <ListLayout.Toolbar>
          <Input
            type="search"
            aria-label="Search invoices"
            placeholder="Search invoices"
            className="w-48"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
          <FilterSelect
            label="Customer"
            allLabel="Any"
            value={customer}
            onValueChange={(v) => {
              setCustomer(v);
              setPage(1);
            }}
            options={CUSTOMERS.map((c) => ({ value: c, label: c }))}
          />
        </ListLayout.Toolbar>
        <ListLayout.Summary summaryCount={3}>
          <StatStrip columns={3}>
            {tile("paid", "Paid", count("paid"))}
            {tile("unpaid", "Unpaid", count("unpaid"))}
            {tile("overdue", "Overdue", count("overdue"))}
          </StatStrip>
        </ListLayout.Summary>
        <ListLayout.Results>
          <ResponsiveTable
            caption="Invoices"
            data={pageRows}
            columns={COLUMNS}
            idKey="id"
            rowLabel={(r) => r.number}
            selectedIds={selected}
            onSelectedIdsChange={setSelected}
          />
        </ListLayout.Results>
        <ListLayout.Footer>
          <PaginationBar
            label="invoices"
            page={page}
            total={rows.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </ListLayout.Footer>
        <ListLayout.Selection
          count={selected.size}
          total={rows.length}
          onClear={() => setSelected(new Set())}
          actions={[
            {
              id: "archive",
              label: "Archive",
              icon: ArchiveIcon,
              onSelect: () => setSelected(new Set()),
            },
            {
              id: "delete",
              label: "Delete",
              icon: TrashIcon,
              destructive: true,
              onSelect: () => setSelected(new Set()),
            },
          ]}
        />
      </ListLayout>
    </div>
  );
}
