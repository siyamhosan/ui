import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";

export { formatBytes };

export function matchesAccept(
  file: { name: string; type: string },
  accept: readonly string[] | undefined,
): boolean {
  if (!accept || accept.length === 0) return true;
  const name = file.name.toLowerCase();
  return accept.some((raw) => {
    const a = raw.trim().toLowerCase();
    if (a.startsWith(".")) return name.endsWith(a);
    if (a.endsWith("/*"))
      return file.type.toLowerCase().startsWith(a.slice(0, -1));
    return file.type.toLowerCase() === a;
  });
}

export function fileProblem(
  file: { name: string; type: string; size: number },
  opts: { accept?: readonly string[]; maxBytes?: number },
): string | null {
  if (!matchesAccept(file, opts.accept)) {
    const kinds = (opts.accept ?? []).join(", ");
    return `${file.name} is not an accepted type (${kinds}).`;
  }
  if (file.size === 0) return `${file.name} is empty.`;
  if (opts.maxBytes !== undefined && file.size > opts.maxBytes)
    return tooBig(file.name, file.size, opts.maxBytes);
  return null;
}

export type UploadStatus = "idle" | "uploading" | "uploaded";

export function fileMeta(
  file: { name: string; size: number },
  opts: { status?: UploadStatus; progress?: number; uploadedLabel?: string },
): { text: string; busy: boolean; progress: number | null } {
  if (opts.status === "uploading") {
    const progress = opts.progress ?? null;
    return {
      text:
        progress === null ? "Uploading…" : `Uploading ${Math.round(progress)}%`,
      busy: true,
      progress,
    };
  }
  const size = formatBytes(file.size);
  if (opts.status === "uploaded")
    return {
      text: `${opts.uploadedLabel ?? "Uploaded"} · ${size}`,
      busy: false,
      progress: null,
    };
  return { text: size, busy: false, progress: null };
}

// Rounded sizes can match (2.01 MB shows as 2 MB), so say it is just over.
export function tooBig(name: string, size: number, max: number): string {
  const shown = formatBytes(size);
  const limit = formatBytes(max);
  return shown === limit
    ? `${name} is just over the ${limit} limit.`
    : `${name} is ${shown}; the limit is ${limit}.`;
}
