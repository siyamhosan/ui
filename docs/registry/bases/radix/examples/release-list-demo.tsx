import { ReleaseList } from "@/registry/bases/radix/components/release-list";

const releases = [
  {
    version: "2.5.0",
    pending: true,
    title: "Bracket editor",
    items: [{ id: "a", type: "feature", title: "Drag teams between slots" }],
  },
  {
    version: "2.4.0",
    releasedAt: "2026-03-10T00:00:00Z",
    title: "Faster schedules",
    sizeLabel: "42 MB",
    downloadHref: "#download-2.4.0",
    changelogHref: "#changelog-2.4.0",
    items: [
      { id: "b", type: "feature", title: "Publish schedules by email" },
      { id: "c", type: "fix", title: "Match times shifted by an hour" },
    ],
  },
  {
    version: "2.3.2",
    releasedAt: "2026-02-21T00:00:00Z",
    sizeLabel: "41 MB",
    checksum: "sha256:1be8d05c77a2f9340e6b",
    downloadHref: "#download-2.3.2",
    items: [],
  },
] as const;

export default function ReleaseListDemo() {
  return (
    <ReleaseList
      className="w-full max-w-3xl"
      releases={releases}
      currentVersion="2.4.0"
    />
  );
}
