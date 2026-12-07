import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";

export type UploadStatus = "queued" | "uploading" | "done" | "error";

export type UploadRules = { accept?: readonly string[]; maxSizeBytes?: number };
export type FileLike = { name: string; type: string; size: number };

export function rejectReason(
  file: FileLike,
  rules: UploadRules,
): string | null {
  const { accept, maxSizeBytes } = rules;
  if (accept?.length) {
    const name = file.name.toLowerCase();
    const ok = accept.some((a) =>
      a.startsWith(".")
        ? name.endsWith(a.toLowerCase())
        : a.endsWith("/*")
          ? file.type.startsWith(a.slice(0, -1))
          : file.type === a,
    );
    if (!ok) return "Type not allowed";
  }
  if (maxSizeBytes !== undefined && file.size > maxSizeBytes)
    return `Over ${formatBytes(maxSizeBytes)}`;
  return null;
}

export function splitFiles<F extends FileLike>(
  files: readonly F[],
  rules: UploadRules,
) {
  const accepted: F[] = [];
  const rejected: { name: string; reason: string }[] = [];
  for (const f of files) {
    const reason = rejectReason(f, rules);
    if (reason) rejected.push({ name: f.name, reason });
    else accepted.push(f);
  }
  return { accepted, rejected };
}

export type QueueSummary = {
  total: number;
  done: number;
  failed: number;
  active: number;
  queued: number;
  /** 0-100 across all items; failed items count as finished. */
  percent: number;
  settled: boolean;
};

export function summarizeQueue(
  items: readonly { status: UploadStatus; progress?: number }[],
): QueueSummary {
  const s: QueueSummary = {
    total: items.length,
    done: 0,
    failed: 0,
    active: 0,
    queued: 0,
    percent: 0,
    settled: false,
  };
  let sum = 0;
  for (const i of items) {
    if (i.status === "done") {
      s.done += 1;
      sum += 100;
    } else if (i.status === "error") {
      s.failed += 1;
      sum += 100;
    } else if (i.status === "uploading") {
      s.active += 1;
      sum += Math.min(100, Math.max(0, i.progress ?? 0));
    } else s.queued += 1;
  }
  s.percent = s.total ? Math.round(sum / s.total) : 0;
  s.settled = s.total > 0 && s.active === 0 && s.queued === 0;
  return s;
}

export type FileKind = "image" | "pdf" | "video" | "audio" | "sheet" | "other";

const EXT: Record<string, FileKind> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  avif: "image",
  svg: "image",
  pdf: "pdf",
  mp4: "video",
  mov: "video",
  webm: "video",
  mkv: "video",
  mp3: "audio",
  wav: "audio",
  ogg: "audio",
  csv: "sheet",
  xls: "sheet",
  xlsx: "sheet",
};

export function fileKind(name: string, mime?: string): FileKind {
  if (mime) {
    if (mime.startsWith("image/")) return "image";
    if (mime.startsWith("video/")) return "video";
    if (mime.startsWith("audio/")) return "audio";
    if (mime === "application/pdf") return "pdf";
    if (mime === "text/csv") return "sheet";
  }
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return EXT[ext] ?? "other";
}

export function queueLine(s: QueueSummary): string {
  if (s.settled && !s.failed) return `All ${s.total} uploaded`;
  const base = `${s.done} of ${s.total} uploaded`;
  return s.failed ? `${base}, ${s.failed} failed` : base;
}
