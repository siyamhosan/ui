export function reasonProblem(input: {
  reason: string;
  required: boolean;
  minLength?: number;
}): string | null {
  const text = input.reason.trim();
  if (input.required && text.length === 0) return "Add a reason first.";
  if (input.minLength && text.length > 0 && text.length < input.minLength)
    return `Explain in at least ${input.minLength} characters (${text.length} so far).`;
  return null;
}

export function initialRisk(
  options: readonly { value: string }[],
  defaultValue?: string,
): string | undefined {
  if (defaultValue && options.some((o) => o.value === defaultValue))
    return defaultValue;
  return options[0]?.value;
}
