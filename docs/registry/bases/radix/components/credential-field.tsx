"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useReducer } from "react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import {
  credentialReducer,
  initialCredentialState,
  visibleSecret,
} from "@/registry/bases/radix/components/credential-logic";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { MaskedValue } from "@/registry/bases/radix/components/masked-value";

export function CredentialField({
  value,
  onReveal,
  copyable = true,
  ...chrome
}: Omit<FieldChrome, "error"> & {
  /** Known value. Omit when the server only sends it on reveal. */
  value?: string;
  /** Audited reveal. Resolve (optionally with the plaintext) to allow; throw to refuse. */
  onReveal?(): Promise<string | undefined | void>;
  copyable?: boolean;
}) {
  const [state, dispatch] = useReducer(
    credentialReducer,
    initialCredentialState,
  );
  const { shown, pending, failure } = state;
  const real = visibleSecret(state, value);
  const toggle = async () => {
    if (shown) return dispatch({ type: "hide" });
    if (!onReveal) return dispatch({ type: "show" });
    dispatch({ type: "reveal-start" });
    try {
      dispatch({ type: "reveal-done", value: await onReveal() });
    } catch (error) {
      dispatch({
        type: "reveal-failed",
        message:
          error instanceof Error
            ? error.message
            : "Could not reveal this value.",
      });
    }
  };
  return (
    <FormField {...chrome} error={failure}>
      {({ id, disabled }) => (
        <div
          data-slot="credential-field"
          className="flex min-w-0 items-center gap-1.5"
        >
          <MaskedValue
            id={id}
            aria-busy={pending || undefined}
            value={real ?? "••••••••••"}
            revealed={real !== undefined}
            className="flex-1"
          />
          <IconButton
            variant="outline"
            size="md"
            tooltip
            aria-pressed={shown}
            aria-label={`Show ${typeof chrome.label === "string" ? chrome.label : "value"}`}
            tooltipLabel={pending ? "Checking…" : shown ? "Hide" : "Show"}
            disabled={disabled || pending}
            onClick={toggle}
            icon={shown ? <EyeOffIcon /> : <EyeIcon />}
          />
          {copyable && real !== undefined ? (
            <CopyButton
              value={real}
              label="Copy"
              buttonVariant="outline"
              size="md"
            />
          ) : null}
        </div>
      )}
    </FormField>
  );
}
