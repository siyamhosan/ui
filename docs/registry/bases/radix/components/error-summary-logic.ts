export type SaveIssue = {
  message: string;
  /** Id of the field to focus when the issue is clicked. */
  fieldId?: string;
};

type FocusableDoc = {
  getElementById(id: string): { focus(): void } | null;
};

export function firstFieldIssue(
  issues: readonly SaveIssue[],
): (SaveIssue & { fieldId: string }) | undefined {
  return issues.find((i): i is SaveIssue & { fieldId: string } =>
    Boolean(i.fieldId),
  );
}

export function focusIssueField(fieldId: string, doc: FocusableDoc): boolean {
  const el = doc.getElementById(fieldId);
  el?.focus();
  return el !== null;
}

export function issueCountTitle(count: number): string {
  return `${count} ${count === 1 ? "problem" : "problems"} to fix`;
}

export function issueKey(issue: SaveIssue, index: number): string {
  return `${issue.fieldId ?? "-"}:${index}`;
}
