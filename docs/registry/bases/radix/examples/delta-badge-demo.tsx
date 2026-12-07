import { DeltaBadge } from "@/registry/bases/radix/components/delta-badge";

const ROWS = [
  { label: "Revenue", value: 12.4 as number | null },
  { label: "Churn", value: -2.1, invert: true },
  { label: "Active projects", value: 0 },
  { label: "Trial conversions", value: null },
  { label: "New segment", value: Number.POSITIVE_INFINITY },
];

export default function DeltaBadgeDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
        {ROWS.map((r) => (
          <li key={r.label} className="flex items-center justify-between">
            <span>{r.label}</span>
            <DeltaBadge
              value={r.value}
              invert={r.invert}
              subject={r.label}
              comparison="from last period"
            />
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between text-sm">
        <span>Stock change</span>
        <span className="flex gap-3">
          <DeltaBadge
            value={12}
            kind="number"
            variant="text"
            subject="Widgets"
          />
          <DeltaBadge value={-2} kind="number" variant="text" subject="Bolts" />
          <DeltaBadge value={0} kind="number" variant="text" subject="Nuts" />
        </span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span>Cash drawer</span>
        <DeltaBadge
          value={-300}
          kind="money"
          currency="USD"
          subject="Drawer"
          comparison="short"
          size="sm"
        />
      </div>
    </div>
  );
}
