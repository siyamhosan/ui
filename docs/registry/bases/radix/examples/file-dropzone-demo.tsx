"use client";

import { useState } from "react";

import { FileDropzone } from "@/registry/bases/radix/components/file-dropzone";

export default function FileDropzoneDemo() {
  const [names, setNames] = useState<string[]>([]);

  return (
    <div className="grid w-full max-w-md gap-3">
      <FileDropzone
        accept={["image/png", "image/jpeg"]}
        hint="PNG or JPG"
        onFiles={(files) => setNames(files.map((file) => file.name))}
      />
      <FileDropzone
        variant="button"
        multiple={false}
        accept={[".csv"]}
        title="Import contacts"
        hint="CSV up to 2 MB"
        onFiles={(files) => setNames(files.map((file) => file.name))}
      />
      <p
        aria-live="polite"
        className="text-xs break-words text-muted-foreground"
      >
        {names.length
          ? `Received: ${names.join(", ")}`
          : "Nothing received yet."}
      </p>
    </div>
  );
}
