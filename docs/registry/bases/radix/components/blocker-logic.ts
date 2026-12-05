export type Blocker = {
  /** The part of the page, e.g. "Registration". Optional. */
  section?: string;
  /** The field as the page names it, e.g. "Closes". */
  field?: string;
  /** What is needed, in plain words: set when registration closes. */
  message: string;
  /** The id of the control to scroll to and focus. */
  focusId?: string;
  /** A page that settles it, when the field is on another page: shown as a link. */
  href?: string;
  /** Runs before the jump when the control is not on screen yet (another tab, row or phase). */
  onGo?: () => void;
};

export type Reason = string | Blocker | readonly Blocker[];

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function blockerLine(b: Blocker): string {
  const where = [b.section, b.field].filter(Boolean).join(" › ");
  const text = where ? `${where}: ${lowerFirst(b.message)}` : b.message;
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

export function toBlockers(reason: Reason | null | undefined): Blocker[] {
  if (reason === undefined || reason === null || reason === "") return [];
  if (typeof reason === "string") return [{ message: reason }];
  if ("message" in reason) return [reason];
  return [...reason];
}

export function reasonText(
  reason: Reason | null | undefined,
): string | undefined {
  const lines = toBlockers(reason).map(blockerLine);
  return lines.length ? lines.join(" ") : undefined;
}

export function firstJump(blockers: readonly Blocker[]): Blocker | undefined {
  return blockers.find((b) => b.focusId || b.onGo);
}

type JumpDoc = {
  getElementById(id: string): {
    scrollIntoView(o?: ScrollIntoViewOptions): void;
    focus(): void;
  } | null;
};

export function jumpTo(
  b: Blocker,
  doc: JumpDoc,
  later: (run: () => void, ms: number) => void = (run, ms) =>
    void setTimeout(run, ms),
): void {
  b.onGo?.();
  const run = () => {
    if (!b.focusId) return;
    const el = doc.getElementById(b.focusId);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.focus();
  };
  if (b.onGo) later(run, 60);
  else run();
}
