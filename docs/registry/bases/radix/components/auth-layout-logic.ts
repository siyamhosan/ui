import type { ComponentType, ReactNode } from "react";

import { defaultCopy } from "@/registry/bases/radix/components/access-gate-logic";

export type AuthStatus =
  | "ready"
  | "loading"
  | "error"
  | "success"
  | "invalid-link"
  | "expired-link"
  | "denied"
  | "feature-off"
  | "not-found";

export type AuthStateCopy = {
  title?: string;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  actions?: ReactNode;
};

export type AuthTokenState = "valid" | "invalid" | "expired" | "not-found";

export function resolveAuthStatus({
  loading,
  error,
  tokenState,
  allowed,
  featureEnabled,
  done,
}: {
  loading?: boolean;
  error?: unknown;
  tokenState?: AuthTokenState;
  allowed?: boolean;
  featureEnabled?: boolean;
  done?: boolean;
}): AuthStatus {
  if (featureEnabled === false) return "feature-off";
  if (loading) return "loading";
  if (tokenState === "not-found") return "not-found";
  if (tokenState === "expired") return "expired-link";
  if (tokenState === "invalid") return "invalid-link";
  if (allowed === false) return "denied";
  if (error) return "error";
  if (done) return "success";
  return "ready";
}

const DEFAULT_COPY: Record<
  Exclude<AuthStatus, "ready" | "loading">,
  { title: string; description: string }
> = {
  error: {
    title: "Something went wrong",
    description: "We could not load this page. Try again in a moment.",
  },
  success: {
    title: "All done",
    description: "You can continue now.",
  },
  "invalid-link": {
    title: "This link is not valid",
    description: "Check the link or request a new one.",
  },
  "expired-link": {
    title: "This link has expired",
    description: "Request a new link to continue.",
  },
  "not-found": {
    title: "We could not find this page",
    description: "The link may be wrong or no longer in use.",
  },
  denied: defaultCopy("no-permission"),
  "feature-off": defaultCopy("feature-off"),
};

export function authStateCopy(
  status: Exclude<AuthStatus, "ready" | "loading">,
  overrides?: AuthStateCopy,
): AuthStateCopy {
  const merged: AuthStateCopy = { ...DEFAULT_COPY[status] };
  if (!overrides) return merged;
  for (const key of Object.keys(overrides) as (keyof AuthStateCopy)[]) {
    if (overrides[key] !== undefined) {
      (merged as Record<string, unknown>)[key] = overrides[key];
    }
  }
  return merged;
}

export function authAnnouncement(
  status: AuthStatus,
  title?: string,
): {
  role: "status" | "alert" | null;
  text: string;
} {
  switch (status) {
    case "success":
      return { role: "status", text: title ?? DEFAULT_COPY.success.title };
    case "loading":
      return { role: "status", text: "Loading" };
    case "ready":
      return { role: null, text: "" };
    default:
      return { role: "alert", text: title ?? DEFAULT_COPY[status].title };
  }
}

export function shouldRefocus(prev: AuthStatus, next: AuthStatus): boolean {
  if (prev === next || next === "loading") return false;
  return !(prev === "loading" && next === "ready");
}

export function cardAlignment(viewportHeight: number): "center" | "top" {
  return viewportHeight < 480 ? "top" : "center";
}
