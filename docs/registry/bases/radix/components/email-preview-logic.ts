export function emailCsp(remoteImages = false): string {
  const img = remoteImages ? "data: https:" : "data:";
  return `default-src 'none'; img-src ${img}; style-src 'unsafe-inline'; font-src data:`;
}

export function emailSrcDoc(
  html: string,
  { remoteImages = false }: { remoteImages?: boolean } = {},
): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${emailCsp(remoteImages)}"><style>body{margin:0;padding:16px;font:14px/1.5 system-ui,sans-serif;color:#1a1a1a;background:#fff;word-wrap:break-word}img{max-width:100%;height:auto}</style></head><body>${html}</body></html>`;
}

export function htmlToText(html: string): string {
  return html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type EmailTab = "html" | "text" | "headers";

export function availableTabs(s: {
  html?: string | null;
  text?: string | null;
  headers?: readonly unknown[] | null;
}): EmailTab[] {
  const tabs: EmailTab[] = [];
  if (s.html) tabs.push("html");
  if (s.text || s.html) tabs.push("text");
  if (s.headers?.length) tabs.push("headers");
  return tabs;
}

export function emailEmptyCopy(opts: {
  emptyLabel?: string;
  masked?: boolean;
}): { title: string; description: string } {
  if (opts.masked)
    return {
      title: opts.emptyLabel ?? "Content masked",
      description: "The content of this message is hidden on purpose.",
    };
  return {
    title: opts.emptyLabel ?? "No message",
    description: "There is no message to show.",
  };
}
