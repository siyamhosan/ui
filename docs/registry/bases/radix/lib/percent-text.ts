export function percentText(rate: number | null | undefined): string {
  if (rate == null) return "—";
  const pct = rate * 100;
  const digits = pct === 0 || pct >= 10 ? 0 : pct >= 1 ? 1 : 2;
  return `${Number(pct.toFixed(digits))}%`;
}

export function wholePercentText(share: number): string {
  if (share > 0 && share < 0.005) return "<1%";
  const rounded = Math.round(share * 100);
  if (share < 1 && rounded >= 100) return "99%";
  return `${rounded}%`;
}
