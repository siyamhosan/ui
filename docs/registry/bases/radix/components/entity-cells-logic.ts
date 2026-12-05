export const EMPTY_CELL = "—";

export function cellText(value: string | null | undefined): string {
  return value?.trim() || EMPTY_CELL;
}

export function privateText(
  hidden: boolean | undefined,
  value: string | null | undefined,
): string {
  return hidden ? "Hidden" : cellText(value);
}

export function countryName(code: string | null | undefined): string | null {
  if (!code) return null;
  try {
    return (
      new Intl.DisplayNames(["en"], { type: "region" }).of(
        code.toUpperCase(),
      ) ?? code
    );
  } catch {
    return code;
  }
}

export function safeHref(href: string): string | null {
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function socialLabel(link: { label?: string; href: string }): string {
  if (link.label?.trim()) return link.label.trim();
  try {
    return new URL(link.href).hostname.replace(/^www\./, "");
  } catch {
    return link.href;
  }
}

export function whatsappHref(phone: string | null | undefined): string | null {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return digits ? `https://wa.me/${digits}` : null;
}
