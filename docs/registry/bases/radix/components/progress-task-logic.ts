import type { ComponentType } from "react";

import { CheckIcon, CircleDashedIcon, Loader2Icon, XIcon } from "lucide-react";

import type { ProgressTone } from "@/registry/bases/radix/components/progress-bar-logic";
import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type TaskStep = {
  id: string;
  label: string;
  state: TaskStepState;
  detail?: string;
};
export type TaskStepState = "pending" | "running" | "done" | "failed";
export type TaskStatus = "queued" | "running" | "succeeded" | "failed";

export const STATUS: Record<
  TaskStatus,
  { tone: StatusTone; bar: ProgressTone; label: string }
> = {
  queued: { tone: "neutral", bar: "default", label: "Queued" },
  running: { tone: "info", bar: "info", label: "Running" },
  succeeded: { tone: "success", bar: "success", label: "Succeeded" },
  failed: { tone: "error", bar: "error", label: "Failed" },
};

export const STEP: Record<
  TaskStepState,
  {
    icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
    iconClassName: string;
    word: string;
    muted: boolean;
  }
> = {
  pending: {
    icon: CircleDashedIcon,
    iconClassName: "text-muted-foreground",
    word: "Pending",
    muted: true,
  },
  running: {
    icon: Loader2Icon,
    iconClassName: "animate-spin motion-reduce:animate-none",
    word: "In progress",
    muted: false,
  },
  done: {
    icon: CheckIcon,
    iconClassName: "text-success",
    word: "Completed",
    muted: false,
  },
  failed: {
    icon: XIcon,
    iconClassName: "text-destructive",
    word: "Failed",
    muted: false,
  },
};

export function taskProgress(
  status: TaskStatus,
  percent?: number,
): number | undefined {
  if (status === "succeeded") return 100;
  if (status === "queued") return 0;
  if (status === "failed") return percent ?? 0;
  return percent;
}
