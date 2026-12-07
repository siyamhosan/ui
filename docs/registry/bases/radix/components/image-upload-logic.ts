import { tooBig } from "@/registry/bases/radix/components/file-field-logic";

export function validateImage(
  file: { type: string; size: number; name: string },
  opts: { accept: readonly string[]; maxBytes?: number },
): string | null {
  const ok = opts.accept.some((a) =>
    a.startsWith(".")
      ? file.name.toLowerCase().endsWith(a.toLowerCase())
      : a.endsWith("/*")
        ? file.type.startsWith(a.slice(0, -1))
        : file.type === a,
  );
  if (!ok) return `${file.name} is not an accepted image type.`;
  if (opts.maxBytes && file.size > opts.maxBytes)
    return tooBig(file.name, file.size, opts.maxBytes);
  return null;
}

// Stored images are removable only through the caller; a picked file can always be cleared.
export function removeVisible(s: {
  hasFile: boolean;
  hasOnRemove: boolean;
}): boolean {
  return s.hasOnRemove || s.hasFile;
}
