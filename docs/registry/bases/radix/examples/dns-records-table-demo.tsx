import { DnsRecordsTable } from "@/registry/bases/radix/components/dns-records-table";

export default function DnsRecordsTableDemo() {
  return (
    <div className="w-full max-w-2xl">
      <DnsRecordsTable
        showStatus
        records={[
          {
            type: "CNAME",
            name: "go",
            value: "edge.example.net",
            state: "verified",
          },
          {
            type: "TXT",
            name: "_verify.go",
            value: "verify=9f3a1c7e22b84d",
            state: "pending",
          },
          {
            type: "TXT",
            name: "go",
            value: "v=spf1 include:mail.example.net ~all",
            state: "failed",
          },
        ]}
      />
    </div>
  );
}
