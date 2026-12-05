export type PasswordStrength = {
  /** 0 (empty) to 4 (strong). */
  score: 0 | 1 | 2 | 3 | 4;
  label: "" | "Weak" | "Fair" | "Good" | "Strong";
  /** What to add next, or null when nothing obvious is missing. */
  suggestion: string | null;
};

const LABELS = ["", "Weak", "Fair", "Good", "Strong"] as const;

export function passwordStrength(value: string): PasswordStrength {
  if (!value) return { score: 0, label: "", suggestion: null };
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) =>
    r.test(value),
  ).length;
  let points = 0;
  if (value.length >= 8) points++;
  if (value.length >= 12) points++;
  if (classes >= 3) points++;
  if (value.length >= 16 && classes >= 2) points++;
  const score = Math.max(1, Math.min(4, points)) as 1 | 2 | 3 | 4;
  let suggestion: string | null = null;
  // Twelve characters is the minimum the suggestion enforces.
  if (value.length < 12) suggestion = "Use at least 12 characters.";
  else if (classes < 3) suggestion = "Mix letters, numbers and symbols.";
  return { score, label: LABELS[score], suggestion };
}

export function confirmMismatch(value: string, confirm: string): string | null {
  if (!confirm) return null;
  return value === confirm ? null : "Passwords do not match.";
}
