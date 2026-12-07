"use client";

import { TriangleAlertIcon, XIcon } from "lucide-react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  bareControl,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import { focusIndexAfterRemoval } from "@/registry/bases/radix/components/focus-after-removal-logic";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  addTokens,
  DEFAULT_DELIMITERS,
  editToken,
  findDuplicate,
  invalidReasons,
  moveFocus,
  type RejectReason,
  removeAt,
  summarize,
  tokenize,
  type Validate,
} from "@/registry/bases/radix/components/tag-input-logic";
import { mergeDescribedBy } from "@/registry/bases/radix/components/text-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export {
  isEmail,
  isInteger,
  matches,
} from "@/registry/bases/radix/components/tag-input-logic";

export type TagState = {
  index: number;
  invalid: boolean;
  reason: string | null;
};

export type TagCommitKey = "enter" | "comma" | "tab" | "blur" | "paste";

export type TagInputProps = FieldChrome & {
  value: string[];
  onChange(next: string[]): void;
  /** Characters that end a value when typed or pasted. */
  delimiters?: string[];
  /** Also end a value on a space. */
  splitOnSpace?: boolean;
  /** What turns the text in the input into a chip. Default: enter, comma, paste and blur. */
  commitOn?: TagCommitKey[];
  normalize?(raw: string): string;
  /** Returns the reason a value is not valid, or `null`. */
  validate?: Validate;
  /** Keep invalid values as flagged chips (default) or refuse them with a message. */
  allowInvalid?: boolean;
  max?: number;
  maxLength?: number;
  allowDuplicates?: boolean;
  caseSensitiveDuplicates?: boolean;
  /** Double-click, F2 or Enter on a chip edits it. */
  editable?: boolean;
  /** `select-first`: Backspace in the empty input focuses the last chip, a second press removes it. */
  backspace?: "remove" | "select-first";
  /** Show an Add button: `auto` on touch screens only. */
  showAddButton?: boolean | "auto";
  renderTag?(tag: string, state: TagState): ReactNode;
  placeholder?: string;
  readOnly?: boolean;
  invalid?: boolean;
  /** Serialised as one hidden input per value. */
  name?: string;
  onReject?(info: { token: string; reason: RejectReason }): void;
};

const ADD_AUTO = "hidden [@media(pointer:coarse)]:inline-flex";

export function TagInput({
  label,
  hideLabel,
  orientation,
  description,
  help,
  error,
  required,
  optional,
  hint,
  id,
  disabled,
  className,
  value,
  onChange,
  delimiters = DEFAULT_DELIMITERS,
  splitOnSpace,
  commitOn = ["enter", "comma", "paste", "blur"],
  normalize,
  validate,
  allowInvalid = true,
  max,
  maxLength,
  allowDuplicates,
  caseSensitiveDuplicates,
  editable,
  backspace = "select-first",
  showAddButton = "auto",
  renderTag,
  placeholder,
  readOnly,
  invalid,
  name,
  onReject,
}: TagInputProps) {
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFocus = useRef<number | "input" | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const summaryId = useId();
  const noteId = useId();

  useEffect(() => () => clearTimeout(flashTimer.current), []);
  useEffect(() => {
    const target = pendingFocus.current;
    if (target === null) return;
    pendingFocus.current = null;
    if (target === "input") inputRef.current?.focus();
    else chipRefs.current[target]?.focus();
  });

  const opts = {
    normalize,
    validate,
    allowInvalid,
    max,
    maxLength,
    allowDuplicates,
    caseSensitiveDuplicates,
  };
  const inactive = !!disabled || !!readOnly;
  const atMax = max !== undefined && value.length >= max;
  const reasons = invalidReasons(value, { validate, maxLength });
  const problems = value.flatMap((tag, i) =>
    reasons[i] ? [{ tag, reason: reasons[i] }] : [],
  );
  const has = (key: TagCommitKey) => commitOn.includes(key);

  const commit = (raw: string[]) => {
    const result = addTokens(value, raw, opts);
    if (result.added.length) onChange(result.next);
    let message = "";
    for (const r of result.rejected)
      onReject?.({ token: r.token, reason: r.reason });
    const dupe = result.rejected.find((r) => r.reason === "duplicate");
    if (dupe) {
      message = "Already added";
      const at = findDuplicate(value, dupe.token, caseSensitiveDuplicates);
      if (at !== -1) {
        setFlash(at);
        clearTimeout(flashTimer.current);
        flashTimer.current = setTimeout(() => setFlash(null), 700);
      }
    }
    const bad = result.rejected.find((r) => r.reason === "invalid");
    if (bad) message = `${bad.token} is not valid: ${bad.message}`;
    if (result.rejected.some((r) => r.reason === "max") && max !== undefined)
      message = `Limit reached (${max})`;
    setNote(message);
    const total = raw.length;
    const only = result.added.length === 1 && total === 1;
    const badOne = result.invalid[0];
    setAnnouncement(
      message && !result.added.length
        ? message
        : only
          ? badOne
            ? `Added ${result.added[0]}. ${badOne.token} is not valid: ${badOne.reason}`
            : `Added ${result.added[0]}`
          : summarize(result),
    );
  };

  const commitDraft = () => {
    const { tokens, partial } = tokenize(draft, delimiters, { splitOnSpace });
    setDraft("");
    if (tokens.length || partial) commit([...tokens, partial]);
  };

  const remove = (index: number) => {
    const tag = value[index];
    pendingFocus.current =
      focusIndexAfterRemoval(index, value.length) ?? "input";
    onChange(removeAt(value, index));
    setNote("");
    setAnnouncement(`Removed ${tag}`);
  };

  const focusTarget = (target: number | "input") => {
    if (target === "input") inputRef.current?.focus();
    else chipRefs.current[target]?.focus();
  };

  const onInputChange = (text: string) => {
    setNote("");
    if (has("comma") && !atMax) {
      const { tokens, partial } = tokenize(text, delimiters, { splitOnSpace });
      const ended =
        !partial.startsWith('"') &&
        text !== "" &&
        (delimiters.includes(text.slice(-1)) ||
          (splitOnSpace && text.endsWith(" ")));
      if (tokens.length || ended) {
        if (tokens.length) commit(tokens);
        setDraft(partial);
        return;
      }
    }
    setDraft(text);
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    if (e.key === "Enter" && draft) {
      e.preventDefault();
      if (has("enter")) commitDraft();
    } else if (e.key === "Tab" && !e.shiftKey && draft && has("tab")) {
      e.preventDefault();
      commitDraft();
    } else if (e.key === "Escape" && draft) {
      e.stopPropagation();
      setDraft("");
    } else if (
      e.key === "ArrowLeft" &&
      el.selectionStart === 0 &&
      el.selectionEnd === 0 &&
      value.length
    ) {
      e.preventDefault();
      focusTarget(value.length - 1);
    } else if (e.key === "Backspace" && !draft && value.length && !readOnly) {
      e.preventDefault();
      if (backspace === "remove") remove(value.length - 1);
      else focusTarget(value.length - 1);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    if (!has("paste") || atMax) return;
    const text = e.clipboardData.getData("text");
    const seps = new Set(delimiters);
    if (splitOnSpace) seps.add(" ");
    if (![...seps].some((sep) => text.includes(sep)) && !/[\r\n]/.test(text))
      return;
    e.preventDefault();
    const { tokens, partial } = tokenize(`${draft}${text}`, delimiters, {
      splitOnSpace,
    });
    setDraft("");
    commit([...tokens, partial]);
  };

  const onChipKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      focusTarget(moveFocus(index, e.key, value.length));
    } else if ((e.key === "Backspace" || e.key === "Delete") && !inactive) {
      e.preventDefault();
      remove(index);
    } else if ((e.key === "F2" || e.key === "Enter") && editable && !inactive) {
      e.preventDefault();
      setEditing(index);
    }
  };

  const finishEdit = (index: number, raw: string | null) => {
    setEditing(null);
    pendingFocus.current = index;
    if (raw === null) return;
    const result = editToken(value, index, raw, opts);
    if (result.error) {
      setNote("Already added");
      setAnnouncement("Already added");
      return;
    }
    if (result.next.length < value.length) {
      pendingFocus.current =
        focusIndexAfterRemoval(index, value.length) ?? "input";
    }
    if (result.next.join("\n") !== value.join("\n")) {
      onChange(result.next);
      setAnnouncement(`Changed to ${result.next[index] ?? "nothing"}`);
    }
  };

  const addVisible = showAddButton === true;
  const addClass =
    showAddButton === "auto" ? ADD_AUTO : addVisible ? "inline-flex" : "hidden";

  return (
    <FormField
      {...{
        label,
        hideLabel,
        orientation,
        description,
        help,
        error,
        required,
        optional,
        hint: hint ?? (max !== undefined ? `${value.length} / ${max}` : null),
        id,
        disabled,
        className,
      }}
    >
      {({ id: controlId, labelId, ...aria }) => (
        <div data-slot="tag-input" className="grid min-w-0 gap-1.5">
          <InputShell
            multiline
            invalid={!!aria["aria-invalid"] || invalid}
            disabled={disabled}
            readOnly={readOnly}
          >
            <div
              role="group"
              aria-labelledby={labelId}
              onClick={(e) => {
                if (e.target === e.currentTarget) inputRef.current?.focus();
              }}
              className="flex min-w-0 flex-1 flex-wrap items-center gap-1 p-1.5"
            >
              <ul
                aria-label="Selected values"
                className="contents"
                data-slot="tag-input-list"
              >
                {value.map((tag, index) => {
                  const reason = reasons[index];
                  const state: TagState = {
                    index,
                    invalid: !!reason,
                    reason: reason ?? null,
                  };
                  if (editing === index)
                    return (
                      <li key={`${tag}-edit`} className="min-w-0">
                        <ChipEditor
                          initial={tag}
                          onDone={(raw) => finishEdit(index, raw)}
                        />
                      </li>
                    );
                  return (
                    <li key={`${tag}-${index}`} className="max-w-full min-w-0">
                      <span
                        data-slot="tag-chip"
                        data-invalid={reason ? "" : undefined}
                        data-flash={flash === index ? "" : undefined}
                        className={cn(
                          "inline-flex h-6 max-w-full items-center gap-0.5 rounded-md border border-edge bg-muted/60 pl-2 text-xs transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 motion-reduce:transition-none",
                          reason &&
                            "border-destructive bg-destructive/10 text-foreground",
                          flash === index && "border-ring bg-accent",
                          inactive ? "pr-2" : "pr-0.5",
                        )}
                      >
                        <button
                          type="button"
                          ref={(el) => {
                            chipRefs.current[index] = el;
                          }}
                          tabIndex={readOnly && index === 0 ? 0 : -1}
                          disabled={disabled}
                          onKeyDown={(e) => onChipKeyDown(e, index)}
                          onDoubleClick={() => {
                            if (editable && !inactive) setEditing(index);
                          }}
                          title={reason ?? undefined}
                          className="flex min-w-0 items-center gap-1 rounded-sm outline-none"
                        >
                          {reason ? (
                            <TriangleAlertIcon
                              aria-hidden="true"
                              className="size-3 shrink-0 text-destructive"
                            />
                          ) : null}
                          <span className="min-w-0 truncate" translate="no">
                            {renderTag ? renderTag(tag, state) : tag}
                          </span>
                          {reason ? (
                            <span className="sr-only">
                              , not valid: {reason}
                            </span>
                          ) : null}
                        </button>
                        {inactive ? null : (
                          <button
                            type="button"
                            tabIndex={-1}
                            aria-label={`Remove ${tag}`}
                            onClick={() => remove(index)}
                            className="grid size-5 shrink-0 place-items-center rounded-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                          >
                            <XIcon aria-hidden="true" className="size-3" />
                          </button>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {readOnly && value.length ? null : (
                <input
                  ref={inputRef}
                  id={controlId}
                  type="text"
                  enterKeyHint="enter"
                  autoComplete="off"
                  value={draft}
                  disabled={disabled}
                  readOnly={readOnly || atMax}
                  placeholder={
                    atMax
                      ? `Limit reached (${max})`
                      : value.length
                        ? undefined
                        : placeholder
                  }
                  aria-invalid={aria["aria-invalid"]}
                  aria-required={aria["aria-required"]}
                  aria-errormessage={aria["aria-errormessage"]}
                  aria-describedby={mergeDescribedBy(
                    aria["aria-describedby"],
                    problems.length ? summaryId : undefined,
                    note ? noteId : undefined,
                  )}
                  onChange={(e) => onInputChange(e.target.value)}
                  onKeyDown={onInputKeyDown}
                  onPaste={onPaste}
                  onBlur={() => {
                    if (has("blur") && draft) commitDraft();
                  }}
                  className={cn(bareControl, "h-6 min-w-[8ch] flex-1 px-1.5")}
                />
              )}
              {inactive ? null : (
                <button
                  type="button"
                  disabled={!draft}
                  onClick={() => {
                    commitDraft();
                    inputRef.current?.focus();
                  }}
                  className={cn(
                    "h-6 items-center rounded-md border border-edge px-2 text-xs font-medium outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-40",
                    addClass,
                  )}
                >
                  Add
                </button>
              )}
            </div>
          </InputShell>
          {note ? (
            <p id={noteId} className="text-xs text-muted-foreground">
              {note}
            </p>
          ) : null}
          {problems.length ? (
            <div
              id={summaryId}
              data-slot="tag-input-problems"
              className="text-xs text-destructive"
            >
              <p className="font-medium">{problems.length} invalid</p>
              <ul className="list-none">
                {problems.map((p, i) => (
                  <li key={`${p.tag}-${i}`} className="break-words">
                    {p.tag} ({p.reason})
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div role="status" aria-live="polite" className="sr-only">
            {announcement}
          </div>
          {name
            ? value.map((tag, index) => (
                <input
                  key={`${tag}-${index}`}
                  type="hidden"
                  name={name}
                  value={tag}
                />
              ))
            : null}
        </div>
      )}
    </FormField>
  );
}

function ChipEditor({
  initial,
  onDone,
}: {
  initial: string;
  onDone(raw: string | null): void;
}) {
  const [text, setText] = useState(initial);
  const done = useRef(false);
  const finish = (raw: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(raw);
  };
  return (
    <input
      autoFocus
      aria-label={`Edit ${initial}`}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          finish(text);
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(null);
        }
      }}
      onBlur={() => finish(text)}
      style={{ width: `${Math.max(text.length, 4) + 2}ch` }}
      className="h-6 max-w-full rounded-md border border-ring bg-surface px-2 text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    />
  );
}
