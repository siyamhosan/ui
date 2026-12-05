"use client";

import type { ReactNode } from "react";

import { StatusPage } from "@/registry/bases/radix/components/status-page";

export function NoAccess({
  title = "You don't have access",
  requires,
  contact,
  actions,
  size = "md",
  className,
}: {
  title?: string;
  /** What permission or role is required, e.g. "Admin". */
  requires?: string;
  /** Who can grant it, e.g. "an organization owner". */
  contact?: string;
  actions?: ReactNode;
  size?: "sm" | "md";
  className?: string;
}) {
  const description = [
    requires ? `This needs ${requires} access.` : null,
    contact ? `Ask ${contact} to grant it.` : null,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <StatusPage
      kind="forbidden"
      fullPage={false}
      size={size}
      title={title}
      description={description || "Ask an admin to grant it."}
      actions={actions ?? null}
      className={className}
    />
  );
}

export function PermissionGate({
  allowed,
  fallback,
  children,
  ...noAccess
}: {
  allowed: boolean;
  fallback?: ReactNode;
  children: ReactNode;
} & Omit<Parameters<typeof NoAccess>[0], "actions">) {
  if (allowed) return <>{children}</>;
  return <>{fallback ?? <NoAccess {...noAccess} />}</>;
}
