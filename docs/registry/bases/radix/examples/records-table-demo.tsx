import { RecordsTable } from "@/registry/bases/radix/components/records-table";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";

type DnsRecord = {
  id: string;
  host: string;
  type: string;
  value: string;
  verified: boolean;
};

const rows: DnsRecord[] = [
  {
    id: "1",
    host: "events.example.com",
    type: "CNAME",
    value: "cname.example.net",
    verified: true,
  },
  {
    id: "2",
    host: "_verify.events.example.com",
    type: "TXT",
    value: "verify=a91f3c27d0",
    verified: false,
  },
];

export default function RecordsTableDemo() {
  return (
    <RecordsTable
      className="w-full max-w-2xl"
      caption="DNS records"
      rows={rows}
      getKey={(row) => row.id}
      columns={[
        { id: "type", header: "Type", value: (r) => r.type, className: "w-20" },
        { id: "host", header: "Host", value: (r) => r.host, mono: true },
        {
          id: "value",
          header: "Value",
          value: (r) => r.value,
          mono: true,
          copyLabel: (r) => `Copy value for ${r.host}`,
        },
        {
          id: "status",
          header: "Status",
          value: (r) => (r.verified ? "Verified" : "Pending"),
          className: "w-28",
          cell: (r) => (
            <StatusBadge
              tone={r.verified ? "success" : "warning"}
              label={r.verified ? "Verified" : "Pending"}
            />
          ),
        },
      ]}
    />
  );
}
