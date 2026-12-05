"use client";

import {
  BreadcrumbTrail,
  type Crumb,
} from "@/registry/bases/radix/components/breadcrumb-trail";
import {
  DetailHeader,
  type DetailHeaderProps,
} from "@/registry/bases/radix/components/detail-header";
import { cn } from "@/registry/bases/radix/lib/utils";

export type ScopedPageHeaderProps = Omit<DetailHeaderProps, "back"> & {
  /** Scope chain, workspace first; the last crumb (no href) is this page. */
  trail: readonly Crumb[];
};

export function ScopedPageHeader({
  trail,
  className,
  ...header
}: ScopedPageHeaderProps) {
  return (
    <div
      data-slot="scoped-page-header"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <BreadcrumbTrail crumbs={trail} />
      <DetailHeader {...header} />
    </div>
  );
}
