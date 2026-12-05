"use client";

import type { ReactNode } from "react";

import { PencilIcon } from "lucide-react";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import {
  MetaList,
  type MetaListProps,
} from "@/registry/bases/radix/components/meta-list";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type InfoPanelProps = {
  title: ReactNode;
  description?: ReactNode;
  /** MetaItem and MetaGroup children; per-row copy and edit come from MetaItem. */
  children: ReactNode;
  layout?: MetaListProps["layout"];
  columns?: MetaListProps["columns"];
  /** Header edit button for the whole panel. */
  onEdit?: () => void;
  /** Header "copy all" text (e.g. a summary or JSON). */
  copyAll?: string;
  loading?: boolean;
  className?: string;
};

export function InfoPanel({
  title,
  description,
  children,
  layout = "sheet",
  columns,
  onEdit,
  copyAll,
  loading,
  className,
}: InfoPanelProps) {
  return (
    <SectionCard
      data-slot="info-panel"
      aria-busy={loading || undefined}
      title={title}
      description={description}
      className={className}
      bodyClassName="p-2"
      actions={
        <>
          {copyAll && !loading ? (
            <CopyButton value={copyAll} label="Copy all details" />
          ) : null}
          {onEdit ? (
            <Button
              variant="ghost"
              size="xs"
              disabled={loading}
              onClick={onEdit}
            >
              <PencilIcon aria-hidden />
              Edit
            </Button>
          ) : null}
        </>
      }
    >
      {loading ? (
        <output className="flex flex-col gap-2 p-2">
          <span className="sr-only">Loading details</span>
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </output>
      ) : (
        <MetaList layout={layout} columns={columns}>
          {children}
        </MetaList>
      )}
    </SectionCard>
  );
}
