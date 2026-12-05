export type MemberStatus = "active" | "invited" | "disabled";

export type MemberLike = {
  id: string;
  role: string;
  status: MemberStatus;
};

export function partitionMembers<T extends MemberLike>(
  all: readonly T[],
): { members: T[]; invitations: T[] } {
  return {
    members: all.filter((m) => m.status !== "invited"),
    invitations: all.filter((m) => m.status === "invited"),
  };
}

export function manageBlockReason(
  member: MemberLike,
  all: readonly MemberLike[],
  opts: { meId?: string; canManage: boolean; ownerRole?: string },
): string | null {
  if (!opts.canManage) return "You do not have permission to manage this.";
  if (member.id === opts.meId) return "You cannot change your own access.";
  const owner = opts.ownerRole ?? "owner";
  if (
    member.role === owner &&
    member.status === "active" &&
    all.filter((m) => m.role === owner && m.status === "active").length <= 1
  )
    return "At least one owner is required.";
  return null;
}
