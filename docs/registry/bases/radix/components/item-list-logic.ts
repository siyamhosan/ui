export function itemTextClass(wrap: boolean | undefined): string {
  return wrap ? "break-words whitespace-normal" : "truncate";
}
