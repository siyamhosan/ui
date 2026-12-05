"use client";

import { MoreHorizontalIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import {
  collapseCrumbs,
  type Crumb,
} from "@/registry/bases/radix/components/breadcrumb-trail-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/bases/radix/ui/breadcrumb";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/bases/radix/ui/dropdown-menu";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type { Crumb } from "@/registry/bases/radix/components/breadcrumb-trail-logic";

export function BreadcrumbTrail({
  crumbs,
  maxVisible = 4,
  className,
}: {
  crumbs: readonly Crumb[];
  maxVisible?: number;
  className?: string;
}) {
  const slots = collapseCrumbs(crumbs, maxVisible);
  return (
    <Breadcrumb
      data-slot="breadcrumb-trail"
      className={cn("min-w-0", className)}
    >
      <BreadcrumbList className="flex-nowrap">
        {slots.map((slot, i) => (
          <Fragment
            key={
              slot.kind === "crumb" ? `${i}-${slot.crumb.label}` : "collapsed"
            }
          >
            {i > 0 ? <BreadcrumbSeparator /> : null}
            <BreadcrumbItem className="min-w-0">
              {slot.kind === "collapsed" ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Show ${slot.hidden.length} hidden ${slot.hidden.length === 1 ? "level" : "levels"}`}
                    >
                      <MoreHorizontalIcon aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {slot.hidden.map((c, hi) =>
                      c.href ? (
                        <DropdownMenuItem key={`${hi}-${c.label}`} asChild>
                          <Link href={c.href}>{c.label}</Link>
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem key={`${hi}-${c.label}`} disabled>
                          {c.label}
                        </DropdownMenuItem>
                      ),
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : slot.crumb.loading ? (
                <>
                  <Skeleton aria-hidden className="h-4 w-24" />
                  <span className="sr-only">Loading</span>
                </>
              ) : slot.current ? (
                <BreadcrumbPage className="truncate">
                  {slot.crumb.label}
                </BreadcrumbPage>
              ) : !slot.crumb.href ? (
                <span className="truncate text-muted-foreground">
                  {slot.crumb.label}
                </span>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={slot.crumb.href} className="max-w-40 truncate">
                    {slot.crumb.label}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
