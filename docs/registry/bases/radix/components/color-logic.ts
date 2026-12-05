const HEX = /^#?([\da-f]{3}|[\da-f]{6})$/i;

export function normalizeHex(raw: string): string | null {
  const m = HEX.exec(raw.trim());
  if (!m?.[1]) return null;
  const d = m[1].toLowerCase();
  const full =
    d.length === 3
      ? d
          .split("")
          .map((c) => c + c)
          .join("")
      : d;
  return `#${full}`;
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const n = normalizeHex(hex);
  if (!n) return null;
  return [1, 3, 5].map((i) => Number.parseInt(n.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

export function clampOpacity(v: number): number {
  return Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 100;
}

export function swatchColor(hex: string, opacity = 100): string {
  const rgb = hexToRgb(hex);
  return rgb
    ? `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]} / ${clampOpacity(opacity)}%)`
    : "transparent";
}
