import type { ChatEvent } from "@/registry/bases/radix/lib/chat-types";

import { ChatTimeline } from "@/registry/bases/radix/components/chat-timeline";

const base = new Date("2026-05-12T09:00:00Z").getTime();
const min = 60_000;

const events: ChatEvent[] = [
  {
    id: "1",
    sender: {
      userId: "@maya",
      displayName: "Maya Lopez",
      isTeam: false,
      teamTag: "CRL",
      captain: true,
    },
    ts: base,
    kind: "text",
    body: "Can we move our match to 6pm?",
    reactions: [],
  },
  {
    id: "2",
    sender: {
      userId: "@maya",
      displayName: "Maya Lopez",
      isTeam: false,
      teamTag: "CRL",
      captain: true,
    },
    ts: base + min,
    kind: "text",
    body: "We can play any court.",
    reactions: [{ key: "+1", count: 1, mine: false }],
  },
  {
    id: "3",
    sender: { userId: "@sam", displayName: "Sam Okafor", isTeam: true },
    ts: base + 12 * min,
    kind: "text",
    body: "Checking with the other team now.",
    replyTo: {
      id: "1",
      displayName: "Maya Lopez",
      body: "Can we move our match to 6pm?",
    },
    reactions: [],
  },
  {
    id: "4",
    sender: { userId: "@sam", displayName: "Sam Okafor", isTeam: true },
    ts: base + 30 * min,
    kind: "file",
    body: "schedule.pdf",
    media: {
      url: "",
      name: "schedule.pdf",
      size: 48_200,
      mime: "application/pdf",
    },
    reactions: [],
  },
  {
    id: "5",
    sender: { userId: "@sam", displayName: "Sam Okafor", isTeam: true },
    ts: base + 31 * min,
    kind: "redacted",
    body: "",
    reactions: [],
  },
];

export default function ChatTimelineDemo() {
  return (
    <div className="flex h-96 w-full max-w-lg flex-col overflow-hidden rounded-lg border border-edge bg-surface">
      <ChatTimeline
        events={events}
        label="Messages with Crimson Lancers"
        onReply={() => {}}
      />
    </div>
  );
}
