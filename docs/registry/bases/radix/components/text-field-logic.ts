export function mergeDescribedBy(
  ...ids: (string | undefined | null)[]
): string | undefined {
  const all = ids.flatMap((s) => (s ? s.split(/\s+/) : [])).filter(Boolean);
  return all.length ? [...new Set(all)].join(" ") : undefined;
}
