import qrcode from "qrcode-generator";

export const QUIET_ZONE = 4;

// Drawn in the browser, so the value never leaves the page.
export function qrPath(value: string): { size: number; path: string } {
  const code = qrcode(0, "M");
  code.addData(value);
  code.make();
  const count = code.getModuleCount();
  let path = "";
  for (let row = 0; row < count; row++)
    for (let col = 0; col < count; col++)
      if (code.isDark(row, col))
        path += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
  return { size: count + QUIET_ZONE * 2, path };
}
