"use client";

import {
  CalendarIcon,
  CheckIcon,
  FlagIcon,
  SendIcon,
  UsersIcon,
} from "lucide-react";

import {
  Timeline,
  TimelineItem,
} from "@/registry/bases/radix/components/timeline";

export default function TimelineDemo() {
  return (
    <div className="grid w-full max-w-xl gap-8">
      <Timeline>
        <TimelineItem tone="success" icon={CheckIcon}>
          <p className="text-sm font-medium">Workspace created</p>
          <p className="text-xs text-muted-foreground">Atlas, 2 days ago</p>
        </TimelineItem>
        <TimelineItem tone="info" icon={SendIcon}>
          <p className="text-sm font-medium">Report emailed</p>
          <p className="text-xs text-muted-foreground">12 members, yesterday</p>
        </TimelineItem>
        <TimelineItem tone="warning" icon={UsersIcon}>
          <p className="text-sm font-medium">3 invites pending</p>
          <p className="text-xs text-muted-foreground">Today, 9:40 AM</p>
        </TimelineItem>
        <TimelineItem icon={CalendarIcon}>
          <p className="text-sm font-medium">Review opens</p>
          <p className="text-xs text-muted-foreground">Saturday, 8:00 AM</p>
        </TimelineItem>
      </Timeline>
      <Timeline orientation="horizontal">
        <TimelineItem tone="success" icon={CheckIcon}>
          <p className="text-sm font-medium">Plan</p>
          <p className="text-xs text-muted-foreground">Done</p>
        </TimelineItem>
        <TimelineItem tone="info">
          <p className="text-sm font-medium">Build</p>
          <p className="text-xs text-muted-foreground">Now</p>
        </TimelineItem>
        <TimelineItem>
          <p className="text-sm font-medium">Review stage</p>
          <p className="text-xs text-muted-foreground">Sat</p>
        </TimelineItem>
        <TimelineItem icon={FlagIcon}>
          <p className="text-sm font-medium">Launch</p>
          <p className="text-xs text-muted-foreground">Sun</p>
        </TimelineItem>
      </Timeline>
    </div>
  );
}
