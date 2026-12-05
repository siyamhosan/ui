import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";

export type EvidenceKind = "image" | "pdf" | "link";

export type EvidenceMeta = {
  bytes?: number;
  width?: number;
  height?: number;
  sha256?: string;
};

export type EvidenceItem = {
  id: string;
  kind: EvidenceKind;
  name: string;
  src: string;
  alt?: string;
  /** One line under the name in the lightbox (who, where, when). */
  caption?: string;
  meta?: EvidenceMeta;
  /** Text read from the file (OCR) shown beside it. */
  text?: string;
  /** Who added it and when (ISO), shown in the details. */
  uploadedBy?: string;
  uploadedAt?: string;
  /** Fetches a short-lived URL on demand; `src` may be empty until it resolves. */
  resolveSrc?: () => Promise<string>;
};

export function imageItems(
  urls: readonly (string | { src: string; name?: string; alt?: string })[],
): EvidenceItem[] {
  return urls.map((u, i) => {
    const o = typeof u === "string" ? { src: u } : u;
    return {
      id: `${i}:${o.src}`,
      kind: "image" as const,
      name: o.name ?? `Image ${i + 1}`,
      src: o.src,
      alt: o.alt,
    };
  });
}

export function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return Math.min(Math.max(Math.trunc(index) || 0, 0), length - 1);
}

export function hasDetails(item: EvidenceItem): boolean {
  return (
    item.kind !== "image" ||
    !!item.meta ||
    !!item.text ||
    !!item.uploadedBy ||
    !!item.uploadedAt
  );
}

export function shortHash(hash: string): string {
  return hash.length <= 14 ? hash : `${hash.slice(0, 8)}…${hash.slice(-4)}`;
}

export function moveIndex(
  index: number,
  delta: number,
  length: number,
): number {
  if (length <= 0) return 0;
  return Math.min(Math.max(index + delta, 0), length - 1);
}

export function metaSummary(meta: EvidenceMeta | undefined): string {
  if (!meta) return "";
  const parts: string[] = [];
  if (meta.width && meta.height) parts.push(`${meta.width} × ${meta.height}`);
  if (meta.bytes !== undefined) parts.push(formatBytes(meta.bytes));
  return parts.join(" · ");
}
