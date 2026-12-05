export type AudiencePreview = {
  count: number;
  sample?: readonly { id: string; label: string }[];
  /** Hash of the resolved audience; changes when the audience changes. */
  fingerprint?: string;
  /** Set when sending to this audience is not allowed; the sentence says why. */
  blocked?: string;
};

export type AudienceStatus =
  | "none"
  | "loading"
  | "error"
  | "stale"
  | "blocked"
  | "empty"
  | "ready";

export function audienceStatus(input: {
  preview?: AudiencePreview | null;
  previewing?: boolean;
  error?: string | null;
  stale?: boolean;
}): AudienceStatus {
  if (input.previewing) return "loading";
  if (input.error) return "error";
  if (!input.preview) return "none";
  if (input.stale) return "stale";
  if (input.preview.blocked) return "blocked";
  if (input.preview.count === 0) return "empty";
  return "ready";
}

export function recipientText(count: number, noun = "recipient"): string {
  return `${count.toLocaleString("en-US")} ${noun}${count === 1 ? "" : "s"}`;
}

export function sampleText(
  sample: readonly { label: string }[],
  count: number,
  show = 3,
): string {
  const names = sample.slice(0, show).map((s) => s.label);
  const more = count - names.length;
  if (names.length === 0) return "";
  if (more <= 0) return names.join(", ");
  return `${names.join(", ")} and ${more.toLocaleString("en-US")} more`;
}
