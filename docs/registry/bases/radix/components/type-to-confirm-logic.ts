export function confirmPhraseFor(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function deleteCopy(kind: string, name: string, verb = "Delete") {
  const phrase = confirmPhraseFor(name);
  return {
    phrase,
    title: `${verb} ${kind} “${phrase}”?`,
    confirmLabel: `${verb} ${kind}`,
    fallbackDescription: "This can't be undone.",
  };
}
