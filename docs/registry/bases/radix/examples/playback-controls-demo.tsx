"use client";

import { useEffect, useState } from "react";

import { PlaybackControls } from "@/registry/bases/radix/components/playback-controls";

const DURATION = 754;

export default function PlaybackControlsDemo() {
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(95);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setCurrentSec((sec) => {
        const next = Math.min(sec + rate, DURATION);
        if (next >= DURATION) clearInterval(timer);
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playing, rate]);

  return (
    <PlaybackControls
      className="w-full max-w-xl"
      label="Video playback"
      playing={playing}
      currentSec={currentSec}
      durationSec={DURATION}
      rate={rate}
      markers={[
        { atSec: 120, label: "Intro", tone: "info" },
        { atSec: 310, label: "Chapter 2", tone: "warning" },
        { atSec: 560, label: "Outro", tone: "error" },
      ]}
      onToggle={() => setPlaying((p) => !p)}
      onSeek={setCurrentSec}
      onRate={setRate}
    />
  );
}
