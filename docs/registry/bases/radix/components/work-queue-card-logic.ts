import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type QueueTone = "clear" | "attention" | "urgent";

export function formatQueueCount(count: number, cap = 99): string {
  return count > cap
    ? `${cap.toLocaleString("en-US")}+`
    : Math.max(0, count).toLocaleString("en-US");
}

export function queueTone(count: number, tone?: QueueTone): QueueTone {
  return tone ?? (count > 0 ? "attention" : "clear");
}

export const QUEUE_TONE: Record<QueueTone, { dot: StatusTone; word: string }> =
  {
    clear: { dot: "success", word: "Clear" },
    attention: { dot: "warning", word: "Needs attention" },
    urgent: { dot: "error", word: "Urgent" },
  };
