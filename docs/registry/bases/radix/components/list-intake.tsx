"use client";

import { UploadIcon } from "lucide-react";
import {
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  confirmText,
  type IntakeLine,
  isTooLarge,
  lineRange,
  type ParsedList,
  parseList,
  sameParsed,
  summaryText,
  trimLines,
} from "@/registry/bases/radix/components/list-intake-logic";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { mergeDescribedBy } from "@/registry/bases/radix/components/text-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Switch } from "@/registry/bases/radix/ui/switch";
import { Textarea } from "@/registry/bases/radix/ui/textarea";

export type { IntakeLine, ParsedList };

const PROBLEM_LIMIT = 200;

export type ListIntakeProps = Omit<FieldChrome, "orientation" | "hint"> & {
  /** The raw text; the parsed result is always derived from it. */
  value: string;
  onValueChange(value: string): void;
  /** Returns the reason a value is not valid, or `null`. */
  validate?(value: string): string | null;
  /** Default: trim. */
  normalize?(raw: string): string;
  /** Skip repeats (default true). */
  dedupe?: boolean;
  onDedupeChange?(dedupe: boolean): void;
  caseSensitive?: boolean;
  max?: number;
  maxBytes?: number;
  /** File types the upload button accepts, e.g. ".txt,.csv". */
  accept?: string;
  noun?: { one: string; many: string };
  /** Disable confirm while any line is invalid, instead of adding the valid ones. */
  blockOnInvalid?: boolean;
  onConfirm(values: string[]): void | Promise<void>;
  confirmLabel?(validCount: number): string;
  pending?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  onParsed?(result: ParsedList): void;
};

export function ListIntake({
  label,
  hideLabel,
  description,
  help,
  error,
  required,
  optional,
  id,
  disabled,
  className,
  value,
  onValueChange,
  validate,
  normalize,
  dedupe: dedupeProp,
  onDedupeChange,
  caseSensitive,
  max,
  maxBytes,
  accept = ".txt,.csv",
  noun = { one: "line", many: "lines" },
  blockOnInvalid,
  onConfirm,
  confirmLabel,
  pending,
  readOnly,
  placeholder,
  onParsed,
}: ListIntakeProps) {
  const [innerDedupe, setInnerDedupe] = useState(true);
  const dedupe = dedupeProp ?? innerDedupe;
  const [settled, setSettled] = useState(value);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const summaryId = useId();
  const inactive = !!disabled || !!readOnly;

  useEffect(() => {
    if (settled === value) return;
    const t = setTimeout(() => setSettled(value), 150);
    return () => clearTimeout(t);
  }, [value, settled]);

  const parsed = useMemo(
    () =>
      parseList(settled, { normalize, validate, dedupe, caseSensitive, max }),
    [settled, normalize, validate, dedupe, caseSensitive, max],
  );
  const onParsedRef = useRef(onParsed);
  useEffect(() => {
    onParsedRef.current = onParsed;
  });
  const lastParsed = useRef<ParsedList | null>(null);
  useEffect(() => {
    if (lastParsed.current && sameParsed(lastParsed.current, parsed)) return;
    lastParsed.current = parsed;
    onParsedRef.current?.(parsed);
  }, [parsed]);

  const busy = settled !== value;
  const tooLarge = isTooLarge(settled, maxBytes);
  const problems = [...parsed.duplicates, ...parsed.invalid].sort(
    (a, b) => a.line - b.line,
  );
  const count = parsed.valid.length;

  const blocked = (): string | null => {
    if (disabled) return "This field is disabled";
    if (readOnly) return "This field is read-only";
    if (parsed.lines.length === 0) return "Paste at least one line";
    if (tooLarge) return "The text is too large";
    if (parsed.truncated) return `Over the limit of ${max}`;
    if (blockOnInvalid && parsed.invalid.length)
      return `Fix ${parsed.invalid.length} invalid ${parsed.invalid.length === 1 ? "line" : "lines"}`;
    if (count === 0) return "No valid lines to add";
    return null;
  };
  const reason = busy ? null : blocked();
  const canConfirm = !busy && !reason && !pending;
  const confirm = () => {
    if (canConfirm) void onConfirm(parsed.valid);
  };

  const jumpTo = (line: number) => {
    const el = textareaRef.current;
    if (!el) return;
    const [start, end] = lineRange(value, line);
    el.focus();
    el.setSelectionRange(start, end);
  };

  const readFile = async (file: File | undefined) => {
    if (!file || inactive) return;
    if (isTooLarge(file, maxBytes)) {
      setFileError(`${file.name} is larger than the ${maxBytes} byte limit.`);
      return;
    }
    try {
      const text = await file.text();
      setFileError(null);
      onValueChange(
        value.trim() ? `${value.replace(/\s+$/, "")}\n${text}` : text,
      );
    } catch {
      setFileError(`Could not read ${file.name}.`);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void readFile(e.dataTransfer.files[0]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      confirm();
    }
  };

  const toggleDedupe = (next: boolean) => {
    setInnerDedupe(next);
    onDedupeChange?.(next);
  };

  return (
    <FormField
      {...{
        label,
        hideLabel,
        description,
        help,
        error,
        required,
        optional,
        id,
        disabled,
        className,
      }}
    >
      {({ id: controlId, labelId: _labelId, ...aria }) => (
        <div
          data-slot="list-intake"
          className="grid min-w-0 gap-4 lg:grid-cols-2"
        >
          <div className="grid min-w-0 content-start gap-2">
            <div
              onDragOver={(e) => {
                if (inactive) return;
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              data-dragging={dragging || undefined}
              className={cn(
                "rounded-md transition-shadow data-[dragging]:ring-[3px] data-[dragging]:ring-ring/50",
              )}
            >
              <Textarea
                ref={textareaRef}
                id={controlId}
                value={value}
                readOnly={readOnly}
                disabled={disabled}
                spellCheck={false}
                placeholder={placeholder ?? `One ${noun.one} per line`}
                aria-busy={busy}
                aria-invalid={aria["aria-invalid"]}
                aria-required={aria["aria-required"]}
                aria-errormessage={aria["aria-errormessage"]}
                aria-describedby={mergeDescribedBy(
                  aria["aria-describedby"],
                  summaryId,
                )}
                onChange={(e) => onValueChange(e.target.value)}
                onKeyDown={onKeyDown}
                className="max-h-80 min-h-40 font-mono text-sm"
              />
            </div>
            {inactive ? null : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept={accept}
                  hidden
                  tabIndex={-1}
                  onChange={(e) => {
                    void readFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                >
                  <UploadIcon aria-hidden="true" />
                  Upload
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!value}
                  onClick={() => onValueChange(trimLines(value))}
                >
                  Trim
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!value}
                  onClick={() => {
                    onValueChange("");
                    textareaRef.current?.focus();
                  }}
                >
                  Clear
                </Button>
                <label className="ml-auto flex items-center gap-2 text-sm">
                  <Switch
                    size="sm"
                    checked={dedupe}
                    onCheckedChange={toggleDedupe}
                  />
                  Remove duplicates
                </label>
              </div>
            )}
            {fileError ? (
              <Callout
                tone="error"
                compact
                dismissible
                onDismiss={() => setFileError(null)}
              >
                {fileError}
              </Callout>
            ) : null}
          </div>

          <div className="grid min-w-0 content-start gap-3">
            <div className="grid grid-cols-3 gap-2">
              <Tile label="Valid" value={count} />
              <Tile label="Duplicate" value={parsed.duplicates.length} />
              <Tile label="Invalid" value={parsed.invalid.length} />
            </div>
            <p
              id={summaryId}
              role="status"
              className="text-sm text-muted-foreground"
            >
              {summaryText(parsed)}
            </p>
            {parsed.truncated ? (
              <Callout tone="error" compact>
                Only {max} {max === 1 ? noun.one : noun.many} can be added at a
                time. Remove the extra lines.
              </Callout>
            ) : null}
            {tooLarge ? (
              <Callout tone="error" compact>
                The text is larger than the {maxBytes} byte limit.
              </Callout>
            ) : null}
            {problems.length ? (
              <ul
                aria-label="Lines to review"
                className="grid max-h-56 gap-0.5 overflow-y-auto rounded-md border border-edge p-1"
              >
                {problems.slice(0, PROBLEM_LIMIT).map((p) => (
                  <ProblemRow key={p.line + p.raw} item={p} onGo={jumpTo} />
                ))}
                {problems.length > PROBLEM_LIMIT ? (
                  <li className="px-2 py-1 text-xs text-muted-foreground">
                    and {problems.length - PROBLEM_LIMIT} more
                  </li>
                ) : null}
              </ul>
            ) : null}
            <div className="sticky bottom-0 -mx-1 bg-background/90 px-1 py-2 backdrop-blur-sm lg:static lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <LoadingButton
                type="button"
                className="w-full sm:w-auto"
                loading={pending}
                reason={reason}
                disabled={busy}
                onClick={confirm}
                kbd="Ctrl Enter"
              >
                {confirmLabel?.(count) ?? confirmText(count, noun)}
              </LoadingButton>
            </div>
          </div>
        </div>
      )}
    </FormField>
  );
}

function Tile({ label, value }: { label: ReactNode; value: number }) {
  return (
    <div className="rounded-md border border-edge bg-surface px-3 py-2">
      <div className="text-lg leading-6 font-semibold tabular-nums">
        {value}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function ProblemRow({
  item,
  onGo,
}: {
  item: IntakeLine;
  onGo(line: number): void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-label={`Go to line ${item.line}: ${item.reason}`}
        onClick={() => onGo(item.line)}
        className="flex w-full min-w-0 flex-wrap items-baseline gap-x-2 rounded-sm px-2 py-1 text-left text-xs outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <span className="font-medium tabular-nums">Line {item.line}</span>
        <span
          className={
            item.status === "invalid" ? "text-destructive" : "text-warning"
          }
        >
          {item.status === "invalid" ? "Invalid" : "Duplicate"}: {item.reason}
        </span>
        <code className="max-w-full min-w-0 truncate font-mono text-muted-foreground">
          {item.raw}
        </code>
      </button>
    </li>
  );
}
