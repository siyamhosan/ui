export type GateMode = "hide" | "disable" | "readonly" | "panel";
export type GateReason = "no-permission" | "feature-off";
export type GateResult = "pass" | GateMode | "pending";

export function resolveGate({
  allowed,
  mode = "hide",
  loading = false,
}: {
  allowed: boolean;
  mode?: GateMode;
  loading?: boolean;
}): GateResult {
  if (loading) return "pending";
  if (allowed) return "pass";
  return mode;
}

const GENERIC_REQUIREMENT = "access";

export function requestSentence(
  template: string | ((requirement: string) => string) | undefined,
  requirement?: string,
): string {
  const name = requirement?.trim() || GENERIC_REQUIREMENT;
  if (typeof template === "function") return template(name);
  if (template) return template.replaceAll("{requirement}", () => name);
  return `I need ${name} to do this. Could you grant it?`;
}

export type GateCheck = {
  allowed: boolean;
  reason?: GateReason;
  requirement?: string;
};

export function joinRequirements(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function combineGates(...gates: readonly GateCheck[]): {
  allowed: boolean;
  reason?: GateReason;
  missing: string[];
  requirement: string;
} {
  const denied = gates.filter((gate) => !gate.allowed);
  if (denied.length === 0)
    return { allowed: true, missing: [], requirement: "" };
  const missing = [
    ...new Set(
      denied
        .map((gate) => gate.requirement?.trim())
        .filter(Boolean) as string[],
    ),
  ];
  const reason = denied.some((gate) => gate.reason === "feature-off")
    ? "feature-off"
    : "no-permission";
  return {
    allowed: false,
    reason,
    missing,
    requirement: joinRequirements(missing),
  };
}

export function defaultCopy(
  reason: GateReason = "no-permission",
  requirement?: string,
): { title: string; description: string } {
  const name = requirement?.trim();
  if (reason === "feature-off")
    return {
      title: name ? `${name} is turned off` : "This feature is turned off",
      description: "It is not available until someone turns it on.",
    };
  return {
    title: name ? `You need ${name}` : "You do not have access",
    description: name
      ? `Your account does not have ${name}.`
      : "Your account does not have permission to do this.",
  };
}
