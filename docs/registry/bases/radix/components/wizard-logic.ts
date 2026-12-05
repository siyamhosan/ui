export function canJumpTo(target: number, furthest: number, count: number) {
  return target >= 0 && target < count && target <= furthest;
}

export function advanceFurthest(
  furthest: number,
  current: number,
  count: number,
) {
  return Math.min(count - 1, Math.max(furthest, current + 1));
}

type Validatable = {
  validate?(): string | null | undefined | Promise<string | null | undefined>;
};

export async function firstInvalidStep(
  steps: readonly Validatable[],
  upTo: number = steps.length - 1,
): Promise<{ index: number; problem: string } | null> {
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const problem = await steps[i]?.validate?.();
    if (problem) return { index: i, problem };
  }
  return null;
}
