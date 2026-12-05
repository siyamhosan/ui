const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

function canAnimate(node: HTMLElement | null): node is HTMLElement {
  return (
    node !== null &&
    typeof node.animate === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function ringBell(node: HTMLElement | null) {
  if (!canAnimate(node)) return;
  node.animate(
    [
      { transform: "rotate(0)" },
      { transform: "rotate(-16deg)", offset: 0.2 },
      { transform: "rotate(13deg)", offset: 0.4 },
      { transform: "rotate(-8deg)", offset: 0.6 },
      { transform: "rotate(4deg)", offset: 0.8 },
      { transform: "rotate(0)" },
    ],
    { duration: 700, easing: "ease-in-out" },
  );
}

export function popBadge(node: HTMLElement | null) {
  if (!canAnimate(node)) return;
  node.animate(
    [
      { transform: "scale(0.6)" },
      { transform: "scale(1.3)", offset: 0.6 },
      { transform: "scale(1)" },
    ],
    { duration: 360, easing: EASE },
  );
}

export function enterRow(node: HTMLElement | null) {
  if (!canAnimate(node)) return;
  node.animate(
    [
      { opacity: 0, transform: "translateY(-12px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 320, easing: EASE },
  );
  node.animate(
    [
      {
        backgroundColor: "color-mix(in oklab, var(--primary) 22%, transparent)",
      },
      {
        backgroundColor: "color-mix(in oklab, var(--primary) 5%, transparent)",
      },
    ],
    { duration: 1600, easing: "ease-out" },
  );
}
