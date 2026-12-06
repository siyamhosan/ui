"use client";

import { useState } from "react";

import {
  type UploadItem,
  UploadQueue,
} from "@/registry/bases/radix/components/upload-queue";

const INITIAL: UploadItem[] = [
  { id: "1", name: "floor-plan.pdf", size: 1_240_000, status: "done" },
  {
    id: "2",
    name: "onboarding-walkthrough.mp4",
    size: 48_200_000,
    status: "uploading",
    progress: 62,
  },
  {
    id: "3",
    name: "members.csv",
    size: 18_400,
    status: "error",
    error: "The connection dropped.",
  },
  { id: "4", name: "poster.png", size: 2_600_000, status: "queued" },
];

export default function UploadQueueDemo() {
  const [items, setItems] = useState(INITIAL);

  const upload = (ids: string[]) =>
    setTimeout(
      () =>
        setItems((all) =>
          all.map((i) =>
            ids.includes(i.id) ? { ...i, status: "done", error: undefined } : i,
          ),
        ),
      1200,
    );

  return (
    <UploadQueue
      className="w-full max-w-xl"
      items={items}
      multiple
      accept={["image/*", "application/pdf", ".csv", "video/*"]}
      maxSizeBytes={100 * 1024 * 1024}
      hint="PDF, images, video or CSV up to 100 MB."
      onFiles={(files) => {
        const added = files.map((f, i) => ({
          id: `${Date.now()}-${i}`,
          name: f.name,
          size: f.size,
          type: f.type,
          file: f,
          status: "uploading" as const,
          progress: 40,
        }));
        setItems((all) => [...all, ...added]);
        upload(added.map((a) => a.id));
      }}
      onRetry={(id) => {
        setItems((all) =>
          all.map((i) =>
            i.id === id ? { ...i, status: "uploading", progress: 40 } : i,
          ),
        );
        upload([id]);
      }}
      onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))}
    />
  );
}
