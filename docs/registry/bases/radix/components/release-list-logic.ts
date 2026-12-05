import {
  type Release,
  RELEASE_TYPES,
  type ReleaseType,
} from "@/registry/bases/radix/components/release-feed-logic";

export type ListedRelease = Release & {
  downloadHref?: string;
  changelogHref?: string;
  /** e.g. "42 MB". */
  sizeLabel?: string;
  /** Hash of the download, shown shortened with a copy button. */
  checksum?: string;
  /** Time zone for the release date: an IANA name or "browser". Default UTC. */
  dateZone?: string;
};

export type ReleaseMarker = "pending" | "current" | "previous";

export function releaseMarker(
  release: Release,
  currentVersion: string | undefined,
): ReleaseMarker {
  if (release.pending) return "pending";
  return release.version === currentVersion ? "current" : "previous";
}

const NUMERIC = /^\d+$/;

// Compares numbers as strings so large values keep their precision.
function compareNumeric(a: string, b: string): number {
  const x = a.replace(/^0+(?=\d)/, "");
  const y = b.replace(/^0+(?=\d)/, "");
  if (x.length !== y.length) return x.length < y.length ? -1 : 1;
  return x === y ? 0 : x < y ? -1 : 1;
}

function splitVersion(v: string): { nums: string[]; pre: string[] | null } {
  const noBuild = v.trim().replace(/^v/i, "").split("+", 1)[0] ?? "";
  const dash = noBuild.indexOf("-");
  const core = dash === -1 ? noBuild : noBuild.slice(0, dash);
  const pre = dash === -1 ? null : noBuild.slice(dash + 1).split(".");
  return {
    nums: core.split(".").map((p) => (NUMERIC.test(p) ? p : "0")),
    pre,
  };
}

export function compareVersions(a: string, b: string): number {
  const x = splitVersion(a);
  const y = splitVersion(b);
  for (let i = 0; i < Math.max(x.nums.length, y.nums.length); i++) {
    const d = compareNumeric(x.nums[i] ?? "0", y.nums[i] ?? "0");
    if (d !== 0) return d;
  }
  if (x.pre === null && y.pre === null) return 0;
  if (x.pre === null) return 1;
  if (y.pre === null) return -1;
  for (let i = 0; i < Math.min(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i] as string;
    const q = y.pre[i] as string;
    const pn = NUMERIC.test(p);
    const qn = NUMERIC.test(q);
    if (pn && qn) {
      const d = compareNumeric(p, q);
      if (d !== 0) return d;
    } else if (pn !== qn) return pn ? -1 : 1;
    else if (p !== q) return p < q ? -1 : 1;
  }
  return Math.sign(x.pre.length - y.pre.length);
}

export function sortReleases<T extends Release>(releases: readonly T[]): T[] {
  return [...releases].sort((a, b) => {
    if (!!a.pending !== !!b.pending) return a.pending ? -1 : 1;
    return compareVersions(b.version, a.version);
  });
}

export function typeCounts(
  release: Release,
): { type: ReleaseType; label: string; count: number }[] {
  return (Object.keys(RELEASE_TYPES) as ReleaseType[])
    .map((type) => ({
      type,
      label: RELEASE_TYPES[type].label,
      count: release.items.filter((i) => i.type === type).length,
    }))
    .filter((c) => c.count > 0);
}

export function shortChecksum(checksum: string, keep = 12): string {
  const [algo, hash] = checksum.includes(":")
    ? (checksum.split(":", 2) as [string, string])
    : ["", checksum];
  const short = hash.length > keep ? `${hash.slice(0, keep)}…` : hash;
  return algo ? `${algo}:${short}` : short;
}
