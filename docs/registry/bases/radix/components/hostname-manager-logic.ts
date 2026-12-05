import type { RemoveConfirmCopy } from "@/registry/bases/radix/components/membership-editor-logic";
import type { VerifyState } from "@/registry/bases/radix/components/verification-logic";

const LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

export function normalizeHostname(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/\.$/, "");
}

export function hostnameError(
  input: string,
  existing: readonly string[] = [],
  noun = "hostname",
): string | null {
  const h = normalizeHostname(input);
  if (h === "") return `Enter a ${noun}`;
  if (h.length > 253) return `${capitalize(noun)} is too long`;
  const labels = h.split(".");
  if (labels.length < 2) return `Use a full ${noun} such as example.com`;
  if (!labels.every((l) => LABEL.test(l)))
    return "Use letters, numbers and hyphens between dots";
  if (existing.map(normalizeHostname).includes(h)) return "Already added";
  return null;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function summarizeHostnames(
  rows: readonly { state: VerifyState }[],
  nounPlural = "hostnames",
): {
  total: number;
  verified: number;
  needsAttention: number;
  text: string;
} {
  const verified = rows.filter((r) => r.state === "verified").length;
  const needsAttention = rows.filter((r) => r.state === "failed").length;
  const total = rows.length;
  const text =
    total === 0
      ? `No ${nounPlural}`
      : `${verified} of ${total} verified${needsAttention ? `, ${needsAttention} need attention` : ""}`;
  return { total, verified, needsAttention, text };
}

export type HostnameAction = "add" | "verify" | "remove";

export type HostnameAccess = Record<
  HostnameAction,
  { allowed: boolean; reason?: string }
>;

export function resolveAccess(
  can: Partial<Record<HostnameAction, boolean>> = {},
  reasons: Partial<Record<HostnameAction, string>> = {},
  disabledReason?: string,
): HostnameAccess {
  const one = (a: HostnameAction) => {
    const legacy = a !== "verify" ? disabledReason : undefined;
    const allowed = (can[a] ?? true) && !legacy;
    return { allowed, reason: allowed ? undefined : (reasons[a] ?? legacy) };
  };
  return { add: one("add"), verify: one("verify"), remove: one("remove") };
}

export type PreCheckResult = {
  host: string;
  valid: boolean;
};

export function addReady(
  draft: string,
  preCheck: PreCheckResult | null,
  gated: boolean,
): boolean {
  if (!gated) return true;
  return Boolean(preCheck?.valid && preCheck.host === normalizeHostname(draft));
}

export function hostnameRemoveCopy(
  host: { host: string } | null,
  removeLabel: string,
  over: RemoveConfirmCopy<{ host: string }> = {},
  noun = "hostname",
): {
  title: string;
  description: string;
  confirmLabel: string;
  successTitle: string;
} {
  const call = (v: string | ((h: { host: string }) => string) | undefined) =>
    host === null ? undefined : typeof v === "function" ? v(host) : v;
  return {
    title: call(over.title) ?? `${removeLabel} ${host?.host ?? noun}?`,
    description:
      call(over.description) ??
      `Visitors using this ${noun} will no longer reach the site. You can add it again later.`,
    confirmLabel: over.confirmLabel ?? removeLabel,
    successTitle: call(over.successTitle) ?? `${capitalize(noun)} removed`,
  };
}
