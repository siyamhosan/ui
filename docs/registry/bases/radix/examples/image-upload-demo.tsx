"use client";

import { useState } from "react";

import { ImageUpload } from "@/registry/bases/radix/components/image-upload";

const STORED = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" rx="48" fill="#0284c7"/><text x="128" y="152" font-size="72" text-anchor="middle" fill="white" font-family="sans-serif">WS</text></svg>',
)}`;

export default function ImageUploadDemo() {
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState<string | null>(STORED);

  return (
    <div className="w-full max-w-md">
      <ImageUpload
        label="Workspace logo"
        file={file}
        src={src}
        onChange={setFile}
        onRemove={() => setSrc(null)}
        maxBytes={2 * 1024 * 1024}
        pasteScope="form"
      />
    </div>
  );
}
