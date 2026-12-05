"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { Callout } from "@/registry/bases/radix/components/callout";
import { Button } from "@/registry/bases/radix/ui/button";

export function TaskCallout(props: {
  title: ReactNode;
  children: ReactNode;
  /** Text of the action link. */
  actionLabel: string;
  href: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Callout
      tone="warning"
      compact={props.compact}
      title={props.title}
      className={props.className}
      action={
        <Button asChild size="sm" variant="outline">
          <Link href={props.href}>{props.actionLabel}</Link>
        </Button>
      }
    >
      {props.children}
    </Callout>
  );
}
