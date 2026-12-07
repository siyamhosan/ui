"use client";

import { CheckIcon, PencilIcon, XIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";
import {
  type Held,
  resolveCommit,
  shouldRelease,
} from "@/registry/bases/radix/components/inline-edit-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Input } from "@/registry/bases/radix/ui/input";
import { Spinner } from "@/registry/bases/radix/ui/spinner";

export type InlineEditProps = {
  value: string;
  /** Persist the new value. Reject to roll back and show the message. */
  onSave(value: string): void | Promise<void>;
  /** Accessible name, e.g. "Project name". Required: there is no visible label. */
  label: string;
  placeholder?: string;
  /** Return a message to block saving. */
  validate?(value: string): string | null;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
};

export function InlineEdit({
  value,
  onSave,
  label,
  placeholder = "Add a value",
  validate,
  disabled,
  maxLength,
  className,
}: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [held, setHeld] = useState<Held | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const skipBlur = useRef(false);
  // Enter closes the editor, and the unmounting input may still blur, so commit once.
  const settled = useRef(false);
  const restoreFocus = useRef(false);
  const errId = useId();
  const pending = saving;
  const shown = held?.next ?? value;

  useEffect(() => {
    if (shouldRelease(held, value, saving)) setHeld(null);
  }, [held, value, saving]);

  useEffect(() => {
    if (editing) {
      skipBlur.current = false;
      settled.current = false;
      inputRef.current?.select();
    } else if (restoreFocus.current) {
      restoreFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [editing]);

  const close = () => {
    restoreFocus.current = true;
    setEditing(false);
  };

  const commit = async (fromBlur = false) => {
    if (settled.current) return;
    const result = resolveCommit(draft, shown, validate);
    if (result.kind === "noop") {
      settled.current = true;
      setError(null);
      return close();
    }
    if (result.kind === "invalid") {
      setError(result.message);
      // Refocusing on blur would trap Tab; the error stays visible instead.
      return fromBlur ? undefined : inputRef.current?.focus();
    }
    settled.current = true;
    setError(null);
    setHeld({ next: result.value, base: value });
    setSaving(true);
    close();
    try {
      await onSave(result.value);
    } catch (error_) {
      setHeld(null);
      setError(error_ instanceof Error ? error_.message : "Couldn't save.");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    skipBlur.current = true;
    settled.current = true;
    setError(null);
    close();
  };

  if (editing) {
    return (
      <div
        data-slot="inline-edit"
        data-state="editing"
        className={cn("grid min-w-0 gap-1", className)}
      >
        <div className="relative min-w-0">
          <Input
            ref={inputRef}
            value={draft}
            maxLength={maxLength}
            aria-label={label}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errId : undefined}
            placeholder={placeholder}
            className="h-8 min-w-0 pr-14"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void commit();
              } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                cancel();
              }
            }}
            onBlur={() => {
              if (skipBlur.current) {
                skipBlur.current = false;
                return;
              }
              void commit(true);
            }}
          />
          {/* onMouseDown keeps the input from blurring (and saving) before Cancel runs. */}
          <div className="absolute inset-y-0 right-1 flex items-center gap-0.5">
            <IconButton
              size="xs"
              aria-label="Cancel edit"
              icon={<XIcon />}
              onMouseDown={(e) => e.preventDefault()}
              onClick={cancel}
            />
            <IconButton
              size="xs"
              aria-label="Save"
              icon={<CheckIcon />}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void commit()}
            />
          </div>
        </div>
        {error ? (
          <p id={errId} role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      data-slot="inline-edit"
      data-state={pending ? "pending" : "idle"}
      className={cn("grid min-w-0 gap-1", className)}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={`${label}: ${shown || "empty"}. Edit`}
        aria-busy={pending || undefined}
        onClick={() => {
          if (saving) return;
          setDraft(shown);
          setError(null);
          setEditing(true);
        }}
        className={cn(
          "group/inline relative flex h-8 w-full min-w-0 cursor-text items-center rounded-md border border-dashed border-control-border bg-transparent pr-14 pl-3 text-left text-base transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] outline-none hover:border-solid hover:bg-accent/50 focus-visible:border-solid focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-dashed disabled:hover:bg-transparent md:text-sm",
          pending && "text-muted-foreground",
        )}
      >
        <span
          className={cn(
            "min-w-0 truncate",
            !shown && "text-muted-foreground italic",
          )}
        >
          {shown || placeholder}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-y-0 right-2 grid w-6 place-items-center text-muted-foreground"
        >
          {pending ? (
            <Spinner className="size-3.5" />
          ) : (
            <PencilIcon className="size-3.5 opacity-60 transition-opacity duration-[var(--dur-base)] group-hover/inline:opacity-100 group-focus-visible/inline:opacity-100 group-disabled/inline:opacity-40" />
          )}
        </span>
      </button>
      <output aria-live="polite" className="sr-only">
        {pending ? "Saving" : ""}
      </output>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
