import type { StatusTone } from "@/registry/bases/radix/components/status-badge";

export type VideoStatus =
  | "live"
  | "recording"
  | "connecting"
  | "idle"
  | "offline"
  | "error";

type StatusInfo = {
  label: string;
  tone: StatusTone;
  pulse: boolean;
  /** Whether the real media element is shown (otherwise a fallback panel). */
  showMedia: boolean;
};

export const VIDEO_STATUS: Record<VideoStatus, StatusInfo> = {
  live: { label: "Live", tone: "success", pulse: true, showMedia: true },
  recording: {
    label: "Recording",
    tone: "error",
    pulse: true,
    showMedia: true,
  },
  connecting: {
    label: "Connecting",
    tone: "info",
    pulse: false,
    showMedia: false,
  },
  idle: { label: "Idle", tone: "neutral", pulse: false, showMedia: true },
  offline: {
    label: "No signal",
    tone: "neutral",
    pulse: false,
    showMedia: false,
  },
  error: { label: "Error", tone: "error", pulse: false, showMedia: false },
};

export const ASPECT = {
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "9/16": "aspect-[9/16]",
} as const;

export type VideoChrome = "full" | "none";

export function resolveVideoStatus(
  status: VideoStatus,
  override: { label?: string; tone?: StatusTone } = {},
): StatusInfo {
  const base = VIDEO_STATUS[status];
  return {
    ...base,
    label: override.label?.trim() || base.label,
    tone: override.tone ?? base.tone,
  };
}

export const showsChrome = (chrome: VideoChrome | undefined) =>
  chrome !== "none";
