export type CredentialKind = "passkey" | "session" | "token";

export type CredentialLike = {
  id: string;
  kind: CredentialKind;
  current?: boolean;
};

const VERB: Record<CredentialKind, string> = {
  passkey: "Remove",
  session: "Revoke",
  token: "Revoke",
};

export function revokeVerb(kind: CredentialKind): string {
  return VERB[kind];
}

export function revocableOthers<T extends CredentialLike>(
  items: readonly T[],
): T[] {
  return items.filter((i) => !i.current);
}

export function atCap(count: number, max?: number): boolean {
  return max !== undefined && count >= max;
}

export function capLabel(count: number, max?: number): string {
  return max === undefined ? `${count} used` : `${count} of ${max} used`;
}

export function lastUsedLabel(
  lastUsedAt: string | null | undefined,
): "never" | "hidden" | "date" {
  if (lastUsedAt === null) return "never";
  return lastUsedAt === undefined ? "hidden" : "date";
}

export function addedLabel(createdAt: string | null | undefined): boolean {
  return Boolean(createdAt);
}
