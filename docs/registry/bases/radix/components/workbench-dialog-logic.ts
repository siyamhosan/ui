export type WorkbenchPanels = "default" | "equal";

export function workbenchColumns(input: {
  rail: boolean;
  aside: boolean;
  panels?: WorkbenchPanels;
}): string {
  // Full class names, so Tailwind's scanner sees them.
  const equal = input.panels === "equal";
  if (input.rail && input.aside)
    return equal
      ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]"
      : "lg:grid-cols-[16rem_minmax(0,1fr)_18rem]";
  if (input.rail)
    return equal
      ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      : "lg:grid-cols-[16rem_minmax(0,1fr)]";
  if (input.aside) return "lg:grid-cols-[minmax(0,1fr)_18rem]";
  return "";
}
