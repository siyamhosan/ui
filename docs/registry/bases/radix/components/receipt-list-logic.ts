export type ReceiptStatus =
  | "queued"
  | "delivered"
  | "pending"
  | "bounced"
  | "failed"
  | "skipped";

export type Receipt = {
  id: string;
  /** Recipient name or address; leave out for a summary row, whose `detail` becomes the main line. */
  recipient?: string;
  detail?: string;
  status: ReceiptStatus;
  at?: string;
  href?: string;
};

export const RECEIPT_META: Record<
  ReceiptStatus,
  { tone: "success" | "warning" | "error" | "info" | "neutral"; label: string }
> = {
  queued: { tone: "neutral", label: "Queued" },
  delivered: { tone: "success", label: "Delivered" },
  pending: { tone: "info", label: "Pending" },
  bounced: { tone: "warning", label: "Bounced" },
  failed: { tone: "error", label: "Failed" },
  skipped: { tone: "neutral", label: "Skipped" },
};

export function countByStatus(
  items: readonly Receipt[],
): Record<ReceiptStatus, number> {
  const out: Record<ReceiptStatus, number> = {
    queued: 0,
    delivered: 0,
    pending: 0,
    bounced: 0,
    failed: 0,
    skipped: 0,
  };
  for (const i of items) out[i.status] += 1;
  return out;
}

export function filterReceipts(
  items: readonly Receipt[],
  status: ReceiptStatus | "all",
  query: string,
): Receipt[] {
  const q = query.trim().toLowerCase();
  return items.filter(
    (i) =>
      (status === "all" || i.status === status) &&
      (q === "" ||
        (i.recipient ?? "").toLowerCase().includes(q) ||
        (i.detail ?? "").toLowerCase().includes(q)),
  );
}

export function receiptLines(r: Receipt): { main: string; sub?: string } {
  return r.recipient
    ? { main: r.recipient, sub: r.detail }
    : { main: r.detail ?? "" };
}
