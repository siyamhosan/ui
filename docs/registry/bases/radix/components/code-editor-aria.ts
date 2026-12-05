export function contentAria(opts: {
  /** The field's DOM id, so a `<label for>` reaches the focusable element. */
  id?: string;
  label: string;
  readOnly?: boolean;
  describedBy?: string;
  invalid?: boolean;
}): Record<string, string> {
  return {
    ...(opts.id ? { id: opts.id } : {}),
    "aria-label": opts.label,
    "aria-multiline": "true",
    ...(opts.readOnly ? { "aria-readonly": "true" } : {}),
    ...(opts.describedBy ? { "aria-describedby": opts.describedBy } : {}),
    ...(opts.invalid ? { "aria-invalid": "true" } : {}),
  };
}
