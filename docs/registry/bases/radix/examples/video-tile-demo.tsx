"use client";

import { Volume2Icon } from "lucide-react";
import { useState } from "react";

import { VideoTile } from "@/registry/bases/radix/components/video-tile";
import { Button } from "@/registry/bases/radix/ui/button";

const Feed = ({ className }: { className: string }) => (
  <div className={`h-full w-full bg-gradient-to-br ${className}`} />
);

export default function VideoTileDemo() {
  const [selected, setSelected] = useState("main");

  return (
    <div className="grid w-full max-w-lg items-start gap-3 sm:grid-cols-2">
      <VideoTile
        title="Main stage"
        subtitle="Camera 1"
        status="live"
        media={<Feed className="from-sky-700 to-slate-900" />}
        selected={selected === "main"}
        onClick={() => setSelected("main")}
        stats={[
          { label: "Bitrate", value: "4.2 Mbps", tone: "success" },
          { label: "Latency", value: "180 ms" },
        ]}
        actions={
          <Button size="icon-sm" variant="ghost" aria-label="Mute Main stage">
            <Volume2Icon />
          </Button>
        }
      />
      <VideoTile
        title="Backstage"
        status="recording"
        media={<Feed className="from-rose-800 to-slate-900" />}
        selected={selected === "back"}
        onClick={() => setSelected("back")}
      />
      <VideoTile
        title="Entrance"
        status="connecting"
        selected={selected === "entrance"}
        onClick={() => setSelected("entrance")}
      />
      <VideoTile
        title="Parking"
        status="error"
        error="Camera stopped sending video."
        selected={selected === "parking"}
        onClick={() => setSelected("parking")}
      />
    </div>
  );
}
