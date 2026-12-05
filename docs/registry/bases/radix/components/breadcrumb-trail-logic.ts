export type Crumb = {
  label: string;
  /** Omit on the current page (the last crumb). */
  href?: string;
  /** Entity label still loading: renders a skeleton. */
  loading?: boolean;
};

export type CrumbSlot =
  | { kind: "crumb"; crumb: Crumb; current: boolean }
  | { kind: "collapsed"; hidden: readonly Crumb[] };

export function collapseCrumbs(
  crumbs: readonly Crumb[],
  maxVisible = 4,
): CrumbSlot[] {
  const max = Math.max(2, Math.floor(maxVisible));
  const asSlot = (crumb: Crumb, i: number): CrumbSlot => ({
    kind: "crumb",
    crumb,
    current: i === crumbs.length - 1,
  });
  if (crumbs.length <= max) return crumbs.map(asSlot);
  const tail = max - 1;
  const firstIdx = 0;
  const tailStart = crumbs.length - tail;
  return [
    asSlot(crumbs[firstIdx] as Crumb, firstIdx),
    { kind: "collapsed", hidden: crumbs.slice(1, tailStart) },
    ...crumbs.slice(tailStart).map((c, i) => asSlot(c, tailStart + i)),
  ];
}
