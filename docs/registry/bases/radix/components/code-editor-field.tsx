"use client";

import { Maximize2Icon } from "lucide-react";
import dynamic from "next/dynamic";
import { useId, useState } from "react";

import {
  CM_LANGUAGE,
  type CodeLanguage,
  editorDescription,
  isEditorReadOnly,
  rowsToHeight,
} from "@/registry/bases/radix/components/code-editor-field-logic";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { WorkbenchDialog } from "@/registry/bases/radix/components/workbench-dialog";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type { CodeLanguage } from "@/registry/bases/radix/components/code-editor-field-logic";

function EditorSkeleton({ height }: { height?: string }) {
  return (
    <div
      aria-hidden
      style={height ? { height } : undefined}
      className="flex-1 animate-pulse rounded-md border border-edge bg-muted motion-reduce:animate-none"
    />
  );
}

// CodeMirror is heavy and browser-only: it loads on first render, never on the server.
const Surface = dynamic(
  () =>
    import("@/registry/bases/radix/components/code-editor").then(
      (m) => m.MapperSourceEditor,
    ),
  { ssr: false, loading: () => <EditorSkeleton /> },
);

type EditorProps = {
  id: string;
  label: string;
  value: string;
  onChange?: (v: string) => void;
  language: CodeLanguage;
  readOnly?: boolean;
  describedBy?: string;
  invalid?: boolean;
  height: string;
  autoFocus?: boolean;
};

function Editor({ id, ...p }: EditorProps) {
  return (
    <div className="flex flex-col" style={{ minHeight: p.height }}>
      <Surface
        htmlName={id}
        label={p.label}
        hideLabel
        value={p.value}
        onChange={p.onChange}
        language={CM_LANGUAGE[p.language]}
        isReadOnly={p.readOnly}
        ariaDescribedBy={p.describedBy}
        isInvalid={p.invalid}
        height={p.height}
        autoFocus={p.autoFocus}
      />
    </div>
  );
}

export function CodeEditorField({
  value,
  onChange,
  language = "ts",
  readOnly,
  rows = 10,
  expandable,
  expandLabel = "Expand editor",
  className,
  ...chrome
}: Omit<FieldChrome, "hint"> & {
  value: string;
  onChange?: (value: string) => void;
  language?: CodeLanguage;
  readOnly?: boolean;
  /** Visible lines before it scrolls. */
  rows?: number;
  /** Adds an Expand button that opens a full-size editor dialog. */
  expandable?: boolean;
  expandLabel?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const uid = useId();
  const labelText =
    typeof chrome.label === "string" ? chrome.label : "Source editor";
  return (
    <>
      <FormField
        {...chrome}
        className={cn("min-w-0", className)}
        hint={
          expandable ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={chrome.disabled}
              onClick={() => setExpanded(true)}
            >
              <Maximize2Icon aria-hidden />
              {expandLabel}
            </Button>
          ) : undefined
        }
      >
        {(control) => (
          <div
            data-slot="code-editor-field"
            data-invalid={chrome.error ? true : undefined}
            className={cn(
              "min-w-0 rounded-md",
              chrome.error && "ring-1 ring-destructive",
              chrome.disabled && "pointer-events-none opacity-60",
            )}
          >
            {expanded ? (
              <EditorSkeleton height={rowsToHeight(rows)} />
            ) : (
              <Editor
                id={control.id}
                label={labelText}
                value={value}
                onChange={onChange}
                language={language}
                readOnly={isEditorReadOnly(readOnly, chrome.disabled)}
                describedBy={control["aria-describedby"]}
                invalid={Boolean(chrome.error)}
                height={rowsToHeight(rows)}
              />
            )}
          </div>
        )}
      </FormField>
      {expandable ? (
        <WorkbenchDialog
          open={expanded}
          onOpenChange={setExpanded}
          title={labelText}
          description={editorDescription(language)}
          size="full"
        >
          {/* Fills the dialog body: the editor gets whatever height is left. */}
          <Editor
            id={`${chrome.id ?? uid}-expanded`}
            label={labelText}
            value={value}
            onChange={onChange}
            language={language}
            readOnly={isEditorReadOnly(readOnly, chrome.disabled)}
            height="calc(100dvh - 12rem)"
            autoFocus={!isEditorReadOnly(readOnly, chrome.disabled)}
          />
        </WorkbenchDialog>
      ) : null}
    </>
  );
}
