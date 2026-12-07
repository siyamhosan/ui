export function maskSecret(value: string, keep = 4): string {
  if (value.length <= keep) return "•".repeat(value.length);
  return `${"•".repeat(Math.min(value.length - keep, 24))}${value.slice(-keep)}`;
}

export function secretLines(value: string): string[] {
  const lines = value.split(/\r?\n/);
  while (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

export function maskLines(value: string): string[] {
  return secretLines(value).map((line) =>
    line === "" ? "" : "•".repeat(Math.min(line.length, 24)),
  );
}
