import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type ReleaseType = "feature" | "improvement" | "fix";

export type ReleaseItem = {
  id: string;
  /** Untyped changes show no badge, are never folded as fixes, and match no type filter. */
  type?: ReleaseType;
  title: string;
  body?: string;
};

export type Release = {
  version: string;
  /** ISO date; absent while pending. */
  releasedAt?: string;
  /** In flight, not shipped yet. */
  pending?: boolean;
  /** Short headline for the release, shown after the version. */
  title?: string;
  /** One paragraph summary under the heading. */
  description?: string;
  items: readonly ReleaseItem[];
};

export const RELEASE_TYPES: Record<
  ReleaseType,
  { label: string; tone: StatusTone }
> = {
  feature: { label: "New", tone: "success" },
  improvement: { label: "Improved", tone: "info" },
  fix: { label: "Fixed", tone: "neutral" },
};

export type ReleaseFilters = { q: string; types: readonly ReleaseType[] };

// A release that never had items is matched by its title and description.
export function filterReleases(
  releases: readonly Release[],
  { q, types }: ReleaseFilters,
): Release[] {
  const needle = q.trim().toLowerCase();
  const out: Release[] = [];
  for (const r of releases) {
    const versionHit =
      needle !== "" && r.version.toLowerCase().includes(needle);
    const items = r.items.filter(
      (i) =>
        (types.length === 0 ||
          (i.type !== undefined && types.includes(i.type))) &&
        (needle === "" ||
          versionHit ||
          i.title.toLowerCase().includes(needle) ||
          (i.body?.toLowerCase().includes(needle) ?? false)),
    );
    if (items.length > 0) out.push({ ...r, items });
    // A release told only by its own title and description (the API's
    // version notes carry no items): match its words; it has no type to match.
    else if (r.items.length === 0 && types.length === 0) {
      const words = `${r.title ?? ""} ${r.description ?? ""}`.toLowerCase();
      if (needle === "" || versionHit || words.includes(needle)) out.push(r);
    }
  }
  return out;
}

export function splitFixes(items: readonly ReleaseItem[]): {
  headline: ReleaseItem[];
  fixes: ReleaseItem[];
} {
  return {
    headline: items.filter((i) => i.type !== "fix"),
    fixes: items.filter((i) => i.type === "fix"),
  };
}
