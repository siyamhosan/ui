"use client";

import { useState } from "react";

import { FileField } from "@/registry/bases/radix/components/file-field";

export default function FileFieldDemo() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="w-full max-w-md">
      <FileField
        label="Contacts CSV"
        description="One contact per row."
        accept={[".csv"]}
        maxBytes={1024 * 1024}
        hint="CSV, up to 1 MB"
        file={file}
        onFile={setFile}
        status={file ? "uploaded" : undefined}
        uploadedLabel="Saved to library"
        required
      />
    </div>
  );
}
