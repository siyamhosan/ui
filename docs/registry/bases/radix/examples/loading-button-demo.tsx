"use client";

import { useEffect, useRef, useState } from "react";

import { LoadingButton } from "@/registry/bases/radix/components/loading-button";

export default function LoadingButtonDemo() {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const save = () => {
    clearTimeout(timer.current);
    setState("loading");
    timer.current = setTimeout(() => {
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 1200);
    }, 1200);
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <LoadingButton
        loading={state === "loading"}
        loadingText="Saving…"
        done={state === "done"}
        doneText="Saved"
        onClick={save}
      >
        Save changes
      </LoadingButton>
      <LoadingButton kbd="⌘ ↵" variant="outline">
        Publish
      </LoadingButton>
      <LoadingButton reason="Add a team name first.">Create team</LoadingButton>
      <LoadingButton loading progress={60} loadingText="Uploading…">
        Upload
      </LoadingButton>
    </div>
  );
}
