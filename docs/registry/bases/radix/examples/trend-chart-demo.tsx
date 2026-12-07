import {
  TrendChart,
  type TrendPoint,
} from "@/registry/bases/radix/components/trend-chart";

const DAYS = [
  "3 Nov",
  "4 Nov",
  "5 Nov",
  "6 Nov",
  "7 Nov",
  "8 Nov",
  "9 Nov",
  "10 Nov",
  "11 Nov",
  "12 Nov",
  "13 Nov",
  "14 Nov",
  "15 Nov",
  "16 Nov",
];
const REGISTERED = [4, 6, 5, 9, 12, 8, 7, 14, 18, 15, 21, 19, 24, 27];
const CANCELLED = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 4, 2, 1, 2];

const POINTS: TrendPoint[] = DAYS.map((short, i) => ({
  short,
  label: `${short} 2026`,
  values: { registered: REGISTERED[i], cancelled: CANCELLED[i] },
}));

export default function TrendChartDemo() {
  return (
    <TrendChart
      className="w-full max-w-xl"
      caption="Registrations by day"
      series={[
        {
          key: "registered",
          label: "Registered",
          tone: "success",
          area: true,
          total: REGISTERED.reduce((a, b) => a + b, 0),
        },
        {
          key: "cancelled",
          label: "Cancelled",
          tone: "error",
          total: CANCELLED.reduce((a, b) => a + b, 0),
        },
      ]}
      points={POINTS}
      references={[{ value: 20, label: "Limit", tone: "warning" }]}
    />
  );
}
