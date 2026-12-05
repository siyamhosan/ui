"use client";

import { useState } from "react";

import { RecordingList } from "@/registry/bases/radix/components/playback-controls";

const recordings = [
  {
    id: "cam-1",
    title: "Court 1, first half",
    meta: "Cam 1, 3 Nov 18:02",
    durationSec: 1810,
    status: { tone: "success", label: "Ready" },
  },
  {
    id: "cam-2",
    title: "Court 1, second half",
    meta: "Cam 1, 3 Nov 18:40",
    durationSec: 1722,
    status: { tone: "warning", label: "Processing" },
  },
  {
    id: "cam-3",
    title: "Court 2, full match",
    meta: "Cam 2, 3 Nov 19:15",
    durationSec: 3604,
    status: { tone: "neutral", label: "Archived" },
  },
] as const;

export default function PlaybackControlsRecordingsDemo() {
  const [activeId, setActiveId] = useState<string>("cam-1");

  return (
    <RecordingList
      className="w-full max-w-md"
      recordings={recordings}
      activeId={activeId}
      onActiveChange={setActiveId}
    />
  );
}
