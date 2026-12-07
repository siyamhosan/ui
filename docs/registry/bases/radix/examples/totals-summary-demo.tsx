import {
  type TotalsLine,
  TotalsSummary,
} from "@/registry/bases/radix/components/totals-summary";

const LINES: TotalsLine[] = [
  { key: "sub", label: "Subtotal", value: 125000 },
  {
    key: "disc",
    label: "Discount",
    sublabel: "Spring offer",
    value: 12500,
    kind: "discount",
  },
  {
    key: "tax",
    label: "Tax",
    sublabel: "VAT 8%",
    value: 9000,
    hint: "Estimated from the billing address.",
  },
  { key: "ship", label: "Shipping", value: 1500 },
  { key: "total", label: "Total", value: 123000, kind: "total" },
  { key: "paid", label: "Paid", value: 50000, kind: "paid" },
  { key: "due", label: "Due", value: 73000, kind: "due" },
];

export default function TotalsSummaryDemo() {
  return (
    <div className="grid w-full max-w-sm gap-8">
      <TotalsSummary
        aria-label="Invoice totals"
        lines={LINES}
        currency="USD"
        locale="en-US"
        dueAccent
        footnote="Tax is estimated."
      />
      <TotalsSummary
        size="sm"
        lines={LINES.map((l) =>
          l.key === "paid"
            ? { ...l, value: 123000 + 2000 }
            : l.key === "due"
              ? { ...l, value: -2000 }
              : l,
        )}
        currency="EUR"
        locale="de-DE"
      />
    </div>
  );
}
