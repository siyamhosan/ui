"use client";

import { useMemo } from "react";

import {
  bareControl,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  checkJson,
  jsonErrorText,
  reformatJson,
} from "@/registry/bases/radix/components/json-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export function JsonField({
  value,
  onChange,
  error,
  readOnly,
  rows = 8,
  ...chrome
}: Omit<FieldChrome, "error"> & {
  value: string;
  onChange(value: string): void;
  /** Server error; local parse error is shown when this is absent. */
  error?: string | null;
  readOnly?: boolean;
  rows?: number;
}) {
  const check = useMemo(
    () => checkJson(value, !!chrome.required),
    [value, chrome.required],
  );
  const local = value.trim() ? jsonErrorText(check) : null;
  const pretty = useMemo(() => reformatJson(value, 2), [value]);
  const min = useMemo(() => reformatJson(value, 0), [value]);
  return (
    <FormField {...chrome} error={error ?? local}>
      {({ id, disabled, labelId: _labelId, ...aria }) => (
        <InputShell
          multiline
          invalid={!!aria["aria-invalid"]}
          disabled={disabled}
          readOnly={readOnly}
          state={check.ok && !check.empty && !error ? "valid" : "idle"}
          footer={
            <div className="flex items-center justify-between gap-2 border-t border-edge/60 px-2 py-1.5">
              <span
                aria-live="polite"
                className={cn(
                  "text-xs",
                  check.ok && !check.empty
                    ? "text-success"
                    : "text-muted-foreground",
                )}
              >
                {check.ok
                  ? check.empty
                    ? "Empty"
                    : "Valid JSON"
                  : "Invalid JSON"}
              </span>
              {readOnly ? null : (
                <span className="flex gap-1">
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    disabled={disabled || !pretty || pretty === value}
                    onClick={() => pretty && onChange(pretty)}
                  >
                    Format
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    disabled={disabled || !min || min === value}
                    onClick={() => min && onChange(min)}
                  >
                    Minify
                  </Button>
                </span>
              )}
            </div>
          }
        >
          <textarea
            data-slot="json-field"
            {...aria}
            id={id}
            rows={rows}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            disabled={disabled}
            readOnly={readOnly}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              bareControl,
              "resize-y py-2 font-mono text-[0.8125rem] leading-5",
            )}
          />
        </InputShell>
      )}
    </FormField>
  );
}
