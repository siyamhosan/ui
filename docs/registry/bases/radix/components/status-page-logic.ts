import type { EmptyTone } from "@/registry/bases/radix/components/empty-state";

export type StatusKind =
  | "not-found"
  | "error"
  | "forbidden"
  | "offline"
  | "expired";

export type StatusActionId = "retry" | "reload" | "home" | "sign-in";

export type StatusCopy = {
  /** Big mono code above the title; omitted when there is no natural one. */
  code?: string;
  title: string;
  description: string;
  tone: EmptyTone;
};

export const STATUS_COPY: Record<StatusKind, StatusCopy> = {
  "not-found": {
    code: "404",
    title: "Page not found",
    description:
      "The page may have moved, or the address may be mistyped. Check the link or head back.",
    tone: "neutral",
  },
  error: {
    title: "Something went wrong",
    description:
      "An unexpected error stopped this page from loading. Try again, or reload.",
    tone: "error",
  },
  forbidden: {
    code: "403",
    title: "You don't have access",
    description:
      "Your account does not have permission to view this. Ask an admin to grant it.",
    tone: "warning",
  },
  offline: {
    title: "You're offline",
    description:
      "The app can't reach the server. Check your connection and try again.",
    tone: "warning",
  },
  expired: {
    title: "Your session expired",
    description: "For your security you were signed out. Sign in to continue.",
    tone: "info",
  },
};

export function defaultActions(
  kind: StatusKind,
  canRetry: boolean,
): StatusActionId[] {
  switch (kind) {
    case "not-found":
    case "forbidden":
      return ["home"];
    case "expired":
      return ["sign-in"];
    case "offline":
      return [canRetry ? "retry" : "reload"];
    case "error":
      return canRetry ? ["retry", "reload"] : ["reload", "home"];
  }
}
