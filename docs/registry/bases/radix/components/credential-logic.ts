export type CredentialState = {
  shown: boolean;
  pending: boolean;
  /** Plaintext returned by the audited reveal; cleared on hide. */
  fetched: string | undefined;
  failure: string | null;
};

export type CredentialAction =
  | { type: "hide" }
  | { type: "show" }
  | { type: "reveal-start" }
  | { type: "reveal-done"; value: unknown }
  | { type: "reveal-failed"; message: string };

export const initialCredentialState: CredentialState = {
  shown: false,
  pending: false,
  fetched: undefined,
  failure: null,
};

export function credentialReducer(
  state: CredentialState,
  action: CredentialAction,
): CredentialState {
  switch (action.type) {
    case "hide":
      return { ...state, shown: false, fetched: undefined };
    case "show":
      return { ...state, shown: true };
    case "reveal-start":
      return { ...state, pending: true, failure: null };
    case "reveal-done":
      return {
        ...state,
        pending: false,
        shown: true,
        fetched: typeof action.value === "string" ? action.value : undefined,
      };
    case "reveal-failed":
      return { ...state, pending: false, failure: action.message };
  }
}

export function visibleSecret(
  state: CredentialState,
  value: string | undefined,
): string | undefined {
  return state.shown ? (state.fetched ?? value) : undefined;
}
