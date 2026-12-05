import { Sparkline } from "@/registry/bases/radix/components/sparkline";

const ROWS = [
  {
    name: "Stream 1",
    values: [2400, 2380, 2500, 2100, 900, 600, 1500, 2300, 2450, 2500],
    tone: "success",
  },
  { name: "Stream 2", values: [2400, 1800, 1200, 700, 400], tone: "error" },
  { name: "Stream 3", values: [1200, 1210, 1190, 1205], tone: "neutral" },
  { name: "Stream 4", values: [3], tone: "neutral" },
  { name: "Stream 5", values: [], tone: "neutral" },
] as const;

export default function SparklineDemo() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <table className="w-full text-sm">
        <caption className="sr-only">Stream bitrate</caption>
        <tbody className="divide-y divide-edge">
          {ROWS.map((row) => (
            <tr key={row.name}>
              <th scope="row" className="py-2 text-left font-normal">
                {row.name}
              </th>
              <td className="py-2 text-right">
                <Sparkline values={row.values} unit="kbps" tone={row.tone} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between gap-4 text-sm">
        <span>Errors per hour</span>
        <Sparkline
          values={[4, null, 9, 7, null, 12, 3]}
          width={160}
          height={32}
          fill={false}
          tone="info"
        />
      </div>
    </div>
  );
}
