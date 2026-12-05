import { ReceiptList } from "@/registry/bases/radix/components/receipt-list";

const receipts = [
  {
    id: "1",
    recipient: "maya@example.com",
    detail: "Match schedule",
    status: "delivered",
    at: "2026-03-14T09:12:00Z",
  },
  {
    id: "2",
    recipient: "jonas@example.com",
    detail: "Match schedule",
    status: "delivered",
    at: "2026-03-14T09:12:00Z",
  },
  {
    id: "3",
    recipient: "priya@example.com",
    detail: "Mailbox full",
    status: "bounced",
    at: "2026-03-14T09:13:00Z",
  },
  {
    id: "4",
    recipient: "leo@example.com",
    detail: "Match schedule",
    status: "pending",
    at: "2026-03-14T09:13:00Z",
  },
  {
    id: "5",
    recipient: "sam@example.com",
    detail: "Address rejected by the provider",
    status: "failed",
    at: "2026-03-14T09:14:00Z",
  },
  {
    id: "6",
    recipient: "ines@example.com",
    detail: "Opted out",
    status: "skipped",
  },
] as const;

export default function ReceiptListDemo() {
  return (
    <ReceiptList
      className="w-full max-w-xl"
      label="emails"
      receipts={receipts}
      filterFrom={5}
    />
  );
}
