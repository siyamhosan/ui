import {
  createStatusRegistry,
  statusLabel,
} from "@/registry/bases/radix/components/status-tone-logic";

export const appStatus = createStatusRegistry({
  registration: {
    draft: "neutral",
    imported: "neutral",
    submitted: "info",
    awaiting_review: "warning",
    under_review: "info",
    action_required: "warning",
    approved: "success",
    rejected: "error",
    withdrawn: "neutral",
    locked: "neutral",
    cancelled_by_organizer: "neutral",
  },
  record: {
    active: "success",
    pending: "warning",
    archived: "neutral",
    banned: "error",
  },
  hostname: {
    pending: "warning",
    verifying: "info",
    active: "success",
    failed: "error",
    disabled: "neutral",
  },
  event: {
    draft: "neutral",
    open: "success",
    live: "success",
    closed: "neutral",
    cancelled: "error",
  },
  member: {
    active: "success",
    invited: "warning",
    disabled: "neutral",
    suspended: "error",
  },
  account: {
    active: "success",
    disabled: "error",
    suspended: "warning",
    pending: "warning",
  },
  session: {
    complete: "success",
    partial: "warning",
    incomplete: "warning",
    expired: "neutral",
    revoked: "error",
  },
  groupPlan: {
    proposed: "info",
    approved: "success",
    rejected: "error",
    committing: "info",
    committed: "success",
  },
  eventVisibility: {
    draft: "neutral",
    private: "warning",
    unlisted: "info",
    public: "success",
    archived: "neutral",
  },
  eventMode: {
    open: "success",
    approval_required: "warning",
    invite_only: "info",
    closed: "neutral",
  },
  /** `live` matches `event.live`. */
  eventLifecycle: {
    draft: "neutral",
    live: "success",
    paused: "warning",
    finished: "info",
    archived: "neutral",
  },
  /** Derived from the window dates, never set by hand. */
  registrationWindow: {
    open: "success",
    closed: "neutral",
  },
  outboxEmail: {
    waiting: "info",
    sent: "info",
    delivered: "success",
    failed: "error",
    cancelled: "neutral",
  },
  announcement: {
    draft: "neutral",
    published: "success",
    expired: "neutral",
  },
  rescheduleRequest: {
    open: "warning",
    approved: "success",
    declined: "neutral",
    moved: "success",
  },
  cameraLogin: {
    ready: "success",
    off: "neutral",
    none: "error",
  },
  cameraSession: {
    upcoming: "info",
    open: "success",
    closing: "warning",
    closed: "neutral",
    stopped: "error",
  },
  visibility: {
    visible: "success",
    scheduled: "info",
    hidden: "neutral",
  },
  stageAccess: {
    acts: "success",
    views: "info",
    none: "neutral",
  },
});

export type AppStatusDomain = keyof typeof appStatus.map;

// Statuses missing here fall back to statusLabel.
const appStatusLabels: Partial<
  Record<AppStatusDomain, Readonly<Record<string, string>>>
> = {
  rescheduleRequest: { open: "To decide", moved: "Team moved" },
  cameraLogin: { ready: "Ready", off: "Turned off", none: "No login" },
  cameraSession: {
    upcoming: "Opens later",
    open: "Open now",
    closing: "Closing",
    stopped: "Stopped",
  },
  visibility: { hidden: "Not visible" },
  stageAccess: {
    acts: "This role does the work",
    views: "This role can look",
    none: "Hidden for this role",
  },
  registrationWindow: { open: "Open now", closed: "Not open" },
};

export function appStatusLabel(domain: AppStatusDomain, status: string) {
  return appStatusLabels[domain]?.[status] ?? statusLabel(status);
}

export function appBadge(domain: AppStatusDomain, status: string) {
  return {
    registry: appStatus,
    domain,
    status,
    label: appStatusLabel(domain, status),
    // A live status is the one thing on screen that is happening now, so its dot pulses.
    live: LIVE_STATUSES[domain]?.includes(status) || undefined,
  };
}

const LIVE_STATUSES: Partial<Record<AppStatusDomain, readonly string[]>> = {
  eventLifecycle: ["live"],
  event: ["live"],
};
