"use client";

import { useState } from "react";

import {
  type ExportJob,
  ExportJobList,
} from "@/registry/bases/radix/components/export-job-list";

const NOW = new Date("2026-06-01T12:00:00Z");
const ago = (hours: number) =>
  new Date(NOW.getTime() - hours * 3_600_000).toISOString();

const JOBS: ExportJob[] = [
  {
    id: "e1",
    label: "Registrations, spring",
    format: "csv",
    status: "ready",
    requestedBy: "Ana Costa",
    createdAt: ago(2),
    sizeBytes: 482_000,
    expiresAt: ago(-70),
  },
  {
    id: "e2",
    label: "Match results",
    format: "xlsx",
    status: "running",
    requestedBy: "Ben Okafor",
    createdAt: ago(0.1),
    percent: 40,
  },
  {
    id: "e3",
    label: "Team roster",
    format: "pdf",
    status: "failed",
    requestedBy: "Ana Costa",
    createdAt: ago(5),
    error: "The export timed out.",
  },
  {
    id: "e4",
    label: "Old standings",
    format: "csv",
    status: "ready",
    createdAt: ago(100),
    sizeBytes: 12_000,
    expiresAt: ago(4),
  },
];

export default function ExportJobListDemo() {
  const [retrying, setRetrying] = useState<string | null>(null);

  return (
    <ExportJobList
      className="w-full max-w-2xl"
      now={NOW}
      jobs={JOBS}
      onDownload={() => {}}
      retryingId={retrying}
      onRetryJob={async (id) => {
        setRetrying(id);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setRetrying(null);
      }}
    />
  );
}
