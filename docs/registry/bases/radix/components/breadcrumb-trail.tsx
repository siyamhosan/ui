"use client";

import { MoreHorizontalIcon } from "lucide-react";
import { Fragment, type ReactElement, type ReactNode } from "react";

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

export type CrumbLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

const defaultLink = (props: CrumbLinkProps) => <a {...props} />;

export function BreadcrumbTrail({
  crumbs,
  maxVisible = 4,
  renderLink = defaultLink,
  className,
}: {
  crumbs: readonly Crumb[];
  /** Crumbs shown before the middle ones collapse into a menu. Default 4. */
  maxVisible?: number;
  /** Renders a link crumb, e.g. a router link. Defaults to a plain anchor. */
  renderLink?: (props: CrumbLinkProps) => ReactElement;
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
                          {renderLink({ href: c.href, children: c.label })}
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
                  {renderLink({
                    href: slot.crumb.href,
                    className: "max-w-40 truncate",
                    children: slot.crumb.label,
                  })}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
