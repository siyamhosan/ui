"use client";

import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import CodeMirror from "@uiw/react-codemirror";
import { useTheme } from "next-themes";
import { useMemo, useState } from "react";

import { contentAria } from "@/registry/bases/radix/components/code-editor-aria";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/radix/ui/dialog";
import { Label } from "@/registry/bases/radix/ui/label";

export type CodeEditorLanguage = "typescript" | "json";

/** @deprecated Use `CodeEditorLanguage`. */
export type MapperSourceEditorLanguage = CodeEditorLanguage;

export type CodeEditorProps = {
  label: string;
  htmlName: string;
  value: string;
  onChange?: (value: string) => void;
  rows?: number;
  height?: string;
  hideLabel?: boolean;
  autoFocus?: boolean;
  language?: CodeEditorLanguage;
  isReadOnly?: boolean;
  /** Ids of the field's description / error text, announced with the editable area. */
  ariaDescribedBy?: string;
  isInvalid?: boolean;
};

/** @deprecated Use `CodeEditorProps`. */
export type MapperSourceEditorProps = CodeEditorProps;

export type ExpandableCodeEditorProps = {
  label: string;
  htmlName: string;
  value: string;
  onChange?: (value: string) => void;
  inlineRows?: number;
  /** Inline editor height as a CSS length, overriding `inlineRows`. */
  height?: string;
  isReadOnly?: boolean;
  language?: CodeEditorLanguage;
  hideLabel?: boolean;
  /** Ids of the field's description / error text, announced with the editable area. */
  ariaDescribedBy?: string;
  isInvalid?: boolean;
};

/** @deprecated Use `ExpandableCodeEditorProps`. */
export type MapperSourceEditorFieldProps = ExpandableCodeEditorProps;

const lineHeightPx = 20;
const editorPaddingPx = 12;

function useResolvedThemeAppearance(): "light" | "dark" {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === "dark" ? "dark" : "light";
}

function createEditorTheme(isDark: boolean) {
  return EditorView.theme(
    {
      "&": {
        backgroundColor: "var(--card) !important",
      },
      ".cm-scroller": {
        fontFamily:
          'var(--font-geist-mono, ui-monospace), "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        fontSize: "13px",
        lineHeight: `${lineHeightPx}px`,
      },
      ".cm-content": {
        color: "var(--foreground)",
      },
      ".cm-gutters": {
        backgroundColor: "var(--card) !important",
        borderRight: "1px solid var(--border)",
        color: "var(--muted-foreground)",
      },
      ".cm-activeLineGutter": {
        backgroundColor:
          "color-mix(in srgb, var(--foreground) 4%, transparent) !important",
      },
      ".cm-activeLine": {
        backgroundColor:
          "color-mix(in srgb, var(--foreground) 4%, transparent) !important",
      },
      "&.cm-focused .cm-cursor": {
        borderLeftColor: "var(--foreground)",
      },
      "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
        backgroundColor:
          "color-mix(in srgb, var(--primary) 18%, transparent) !important",
      },
    },
    { dark: isDark },
  );
}

// Raw chart tokens can fail text contrast on the card, so each is pulled toward the foreground.
function syntaxColor(chart: number): string {
  return `color-mix(in oklch, var(--chart-${chart}) 60%, var(--foreground))`;
}

function createHighlightStyle() {
  return HighlightStyle.define([
    { tag: t.keyword, color: syntaxColor(1) },
    {
      tag: [t.string, t.special(t.string)],
      color: syntaxColor(2),
    },
    {
      tag: t.comment,
      color: "var(--muted-foreground)",
      fontStyle: "italic",
    },
    { tag: t.number, color: syntaxColor(3) },
    { tag: t.function(t.variableName), color: syntaxColor(4) },
    { tag: t.typeName, color: syntaxColor(5) },
    { tag: t.variableName, color: "var(--foreground)" },
    { tag: t.operator, color: "var(--muted-foreground)" },
    { tag: t.propertyName, color: syntaxColor(4) },
    { tag: t.tagName, color: syntaxColor(1) },
    { tag: t.attributeName, color: syntaxColor(3) },
    { tag: t.punctuation, color: "var(--muted-foreground)" },
  ]);
}

function createExtensions(
  isDark: boolean,
  language: CodeEditorLanguage,
  aria: Record<string, string>,
) {
  return [
    language === "json" ? json() : javascript({ typescript: true }),
    createEditorTheme(isDark),
    syntaxHighlighting(createHighlightStyle()),
    EditorView.lineWrapping,
    // The editable element is what a screen reader focuses: name it there, not on the wrapper.
    EditorView.contentAttributes.of(aria),
  ];
}

function editorHeight(rows: number): string {
  return `${rows * lineHeightPx + editorPaddingPx * 2}px`;
}

type CodeEditorSurfaceProps = {
  htmlName: string;
  value: string;
  onChange?: (value: string) => void;
  height: string;
  ariaLabel: string;
  ariaDescribedBy?: string;
  isInvalid?: boolean;
  autoFocus?: boolean;
  isReadOnly?: boolean;
  language?: CodeEditorLanguage;
};

function CodeEditorSurface({
  htmlName,
  value,
  onChange,
  height,
  ariaLabel,
  ariaDescribedBy,
  isInvalid,
  autoFocus,
  isReadOnly = false,
  language = "typescript",
}: CodeEditorSurfaceProps) {
  const appearance = useResolvedThemeAppearance();
  const extensions = useMemo(
    () =>
      createExtensions(
        appearance === "dark",
        language,
        contentAria({
          id: htmlName,
          label: ariaLabel,
          readOnly: isReadOnly,
          describedBy: ariaDescribedBy,
          invalid: isInvalid,
        }),
      ),
    [
      appearance,
      language,
      htmlName,
      ariaLabel,
      isReadOnly,
      ariaDescribedBy,
      isInvalid,
    ],
  );

  return (
    <div
      className="overflow-hidden rounded-md border bg-card focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30"
      data-testid="code-editor"
    >
      <CodeMirror
        value={value}
        height={height}
        theme="none"
        extensions={extensions}
        onChange={onChange ?? (() => {})}
        autoFocus={autoFocus}
        editable={!isReadOnly}
        readOnly={isReadOnly}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: !isReadOnly,
          bracketMatching: true,
          autocompletion: false,
          indentOnInput: !isReadOnly,
          closeBrackets: !isReadOnly,
        }}
        aria-label={ariaLabel}
      />
    </div>
  );
}

export function CodeEditor({
  label,
  htmlName,
  value,
  onChange,
  rows = 14,
  height,
  hideLabel = false,
  autoFocus,
  language = "typescript",
  isReadOnly = false,
  ariaDescribedBy,
  isInvalid,
}: CodeEditorProps) {
  const resolvedHeight = height ?? editorHeight(rows);

  return (
    <div className="flex w-full flex-col gap-1">
      {!hideLabel ? <Label htmlFor={htmlName}>{label}</Label> : null}
      <CodeEditorSurface
        htmlName={htmlName}
        value={value}
        onChange={onChange}
        height={resolvedHeight}
        ariaLabel={label}
        ariaDescribedBy={ariaDescribedBy}
        isInvalid={isInvalid}
        autoFocus={autoFocus}
        language={language}
        isReadOnly={isReadOnly}
      />
    </div>
  );
}

export function ExpandableCodeEditor({
  label,
  htmlName,
  value,
  onChange,
  inlineRows = 6,
  height,
  isReadOnly = false,
  language = "typescript",
  hideLabel = false,
  ariaDescribedBy,
  isInvalid,
}: ExpandableCodeEditorProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div className="flex w-full flex-col gap-1">
        <div className="flex w-full items-center justify-between gap-2">
          {!hideLabel ? <Label htmlFor={htmlName}>{label}</Label> : <span />}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(true)}
          >
            Expand editor
          </Button>
        </div>
        {!expanded ? (
          <CodeEditorSurface
            htmlName={htmlName}
            value={value}
            onChange={onChange}
            height={height ?? editorHeight(inlineRows)}
            ariaLabel={label}
            ariaDescribedBy={ariaDescribedBy}
            isInvalid={isInvalid}
            isReadOnly={isReadOnly}
            language={language}
          />
        ) : null}
      </div>
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="max-h-[92vh] w-[96vw] max-w-[96vw] sm:max-w-[96vw]">
          <DialogHeader>
            <DialogTitle>{label}</DialogTitle>
            <DialogDescription className="sr-only">
              Expanded code editor
            </DialogDescription>
          </DialogHeader>
          <CodeEditorSurface
            htmlName={`${htmlName}-expanded`}
            value={value}
            onChange={onChange}
            height="calc(92vh - 9rem)"
            ariaLabel={label}
            ariaDescribedBy={ariaDescribedBy}
            isInvalid={isInvalid}
            autoFocus={!isReadOnly}
            isReadOnly={isReadOnly}
            language={language}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

/** @deprecated Use `CodeEditor`. */
export const MapperSourceEditor = CodeEditor;

/** @deprecated Use `ExpandableCodeEditor`. */
export const MapperSourceEditorField = ExpandableCodeEditor;
