export function canSave(state: {
  dirty: boolean;
  saving?: boolean;
  disabled?: boolean;
  /** Why the draft can't be saved (it names the field); null when it can. */
  blocked?: string | null;
}): boolean {
  return state.dirty && !state.saving && !state.disabled && !state.blocked;
}

export function footerParts(o: { saveBar: boolean; hasExtra: boolean }) {
  return { bar: o.saveBar, extra: o.hasExtra, any: o.saveBar || o.hasExtra };
}

// A failed save is shown by the section, so its rejection is caught here.
export function startSave(onSave: () => void | Promise<void>): Promise<void> {
  return Promise.resolve()
    .then(onSave)
    .catch(() => {});
}
