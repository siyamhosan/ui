export type RemoveConfirmCopy<M> = {
  title?: string | ((member: M) => string);
  description?: string | ((member: M) => string);
  confirmLabel?: string;
  successTitle?: string | ((member: M) => string);
};

const call = <M>(v: string | ((m: M) => string) | undefined, m: M) =>
  typeof v === "function" ? v(m) : v;

const cap = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

export function removeCopy<M extends { name: string }>(
  member: M | undefined,
  noun: string,
  over: RemoveConfirmCopy<M> = {},
): {
  title: string;
  description: string;
  confirmLabel: string;
  successTitle: string;
} {
  return {
    title:
      (member && call(over.title, member)) ?? `Remove ${member?.name ?? noun}?`,
    description:
      (member && call(over.description, member)) ??
      `They lose access granted through this ${noun} role.`,
    confirmLabel: over.confirmLabel ?? "Remove",
    successTitle:
      (member && call(over.successTitle, member)) ?? `${cap(noun)} removed`,
  };
}

export function notifyMemberNavigate<M>(
  onNavigate:
    | ((member: M, event: { preventDefault(): void }) => void)
    | undefined,
  member: M,
  event: { preventDefault(): void },
  hitLink: boolean,
): boolean {
  if (!onNavigate || !hitLink) return false;
  onNavigate(member, event);
  return true;
}
