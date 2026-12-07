export type SecretKind = "password" | "pin" | "otp";

export type StepUpResult =
  | { ok: true }
  | { ok: false; reason: "wrong-secret"; attemptsLeft?: number }
  | { ok: false; reason: "locked"; until?: Date }
  | { ok: false; reason: "error"; message: string };

export type StepUpState = {
  attemptsLeft?: number;
  fieldError: string | null;
  banner: string | null;
  locked: boolean;
  until: Date | null;
  done: boolean;
};

export function initialState(attempts?: number): StepUpState {
  return {
    attemptsLeft: attempts,
    fieldError: null,
    banner: null,
    locked: false,
    until: null,
    done: false,
  };
}

export const DEFAULT_LABEL: Record<SecretKind, string> = {
  password: "Password",
  pin: "PIN",
  otp: "Verification code",
};

export const SECRET_NOUN: Record<SecretKind, string> = {
  password: "password",
  pin: "PIN",
  otp: "code",
};

export function attemptsLabel(left: number | undefined): string | null {
  if (left === undefined) return null;
  if (left <= 0) return "No attempts left";
  return `${left} ${left === 1 ? "attempt" : "attempts"} left`;
}

export function canSubmit({
  secret,
  kind,
  length,
  pending,
  locked,
}: {
  secret: string;
  kind: SecretKind;
  length?: number;
  pending: boolean;
  locked: boolean;
}): boolean {
  if (pending || locked) return false;
  if (kind === "password") return secret.length > 0;
  return secret.length === (length ?? (kind === "pin" ? 4 : 6));
}

export function reduceResult(
  state: StepUpState,
  result: StepUpResult,
  noun = "password",
): StepUpState {
  if (result.ok) return { ...initialState(state.attemptsLeft), done: true };
  switch (result.reason) {
    case "wrong-secret": {
      const left =
        result.attemptsLeft ??
        (state.attemptsLeft === undefined
          ? undefined
          : Math.max(0, state.attemptsLeft - 1));
      return {
        ...state,
        attemptsLeft: left,
        fieldError: `Incorrect ${noun}`,
        banner: null,
      };
    }
    case "locked":
      return {
        ...state,
        locked: true,
        until: result.until ?? null,
        fieldError: null,
        banner: null,
      };
    case "error":
      return { ...state, fieldError: null, banner: result.message };
  }
}

export function shouldClearSecret(result: StepUpResult): boolean {
  return result.ok || result.reason === "wrong-secret";
}

export function lockRemaining(until: Date, now: number): string | null {
  const ms = until.getTime() - now;
  if (ms <= 0) return null;
  const seconds = Math.ceil(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  return `${Math.ceil(seconds / 60)} min`;
}
