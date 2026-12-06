"use client";

import {
  ArrowDownIcon,
  BanIcon,
  FileTextIcon,
  ImageIcon,
  InfoIcon,
  ReplyIcon,
} from "lucide-react";
import {
  memo,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  isNearBottom,
  layoutTimeline,
} from "@/registry/bases/radix/components/chat-timeline-logic";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Spinner } from "@/registry/bases/radix/ui/spinner";

export type ChatReaction = {
  key: string;
  count: number;
  mine: boolean;
};

export type ChatEvent = {
  id: string;
  sender: {
    userId: string;
    displayName: string;
    /** Marks the viewer's own messages, which sit on the right. */
    isOwn?: boolean;
    /** Shown next to the sender's name at the start of a run. */
    badge?: ReactNode;
  };
  ts: number;
  kind: "text" | "image" | "file" | "notice" | "redacted";
  body: string;
  media?: {
    url: string;
    name: string;
    size?: number;
    mime?: string;
  };
  replyTo?: { id: string; displayName?: string; body?: string };
  reactions: ChatReaction[];
  /** True while a local echo is still sending. */
  pending?: boolean;
  /** True when a local echo failed to send. */
  failed?: boolean;
};

export type ResolveMediaUrl = (url: string | undefined) => string | undefined;

const identity: ResolveMediaUrl = (url) => url || undefined;

export type ChatTimelineProps = {
  /** Oldest first. */
  events: readonly ChatEvent[];
  /** Accessible name of the message list, e.g. "Messages with Ana". */
  label: string;
  hasMore?: boolean;
  loadingOlder?: boolean;
  /** Called when the reader scrolls to the top while `hasMore`. */
  onLoadOlder?: () => void;
  /** Maps a media URL to the URL to display, e.g. to add a signature. */
  resolveMediaUrl?: ResolveMediaUrl;
  /** A picture was clicked: open it (`useImageLightbox`). */
  onOpenImage?: (event: ChatEvent, src: string, from: HTMLElement) => void;
  /** Hover action "Reply"; omit to hide it. */
  onReply?: (event: ChatEvent) => void;
  /** Shown when there are no messages. */
  empty?: ReactNode;
  className?: string;
};

export function ChatTimeline({
  events,
  label,
  hasMore = false,
  loadingOlder = false,
  onLoadOlder,
  resolveMediaUrl = identity,
  onOpenImage,
  onReply,
  empty,
  className,
}: ChatTimelineProps) {
  const entries = useMemo(() => layoutTimeline(events), [events]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const restoreFrom = useRef<number | null>(null);
  const [away, setAway] = useState(false);

  // Older pages keep the reader's place; new messages follow when pinned.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (restoreFrom.current !== null) {
      el.scrollTop = el.scrollHeight - restoreFrom.current;
      restoreFrom.current = null;
    } else if (pinned.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    pinned.current = isNearBottom(el);
    setAway(!pinned.current);
    if (el.scrollTop < 80 && hasMore && !loadingOlder && onLoadOlder) {
      restoreFrom.current = el.scrollHeight - el.scrollTop;
      onLoadOlder();
    }
  };
  const toBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    pinned.current = true;
    setAway(false);
  };
  // A picture that finished loading grows the list: stay at the bottom.
  const onMediaLoad = useCallback(() => {
    const el = scrollRef.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, []);

  return (
    <div
      data-slot="chat-timeline"
      className={cn("relative flex min-h-0 flex-1 flex-col", className)}
    >
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-3"
      >
        {loadingOlder ? (
          <div className="flex justify-center py-2 text-muted-foreground">
            <Spinner aria-label="Loading older messages" />
          </div>
        ) : null}
        {events.length === 0 && !loadingOlder ? (
          (empty ?? null)
        ) : (
          <ol aria-label={label} className="flex min-w-0 flex-col">
            {entries.map((entry) =>
              entry.type === "day" ? (
                <li
                  key={entry.key}
                  className="my-3 flex justify-center text-xs text-muted-foreground"
                >
                  <span className="rounded-full bg-muted px-2.5 py-0.5">
                    <LocalTime
                      value={entry.ts}
                      format={{
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      }}
                    />
                  </span>
                </li>
              ) : (
                <MessageRow
                  key={entry.key}
                  event={entry.event}
                  runStart={entry.runStart}
                  runEnd={entry.runEnd}
                  resolveMediaUrl={resolveMediaUrl}
                  onOpenImage={onOpenImage}
                  onReply={onReply}
                  onMediaLoad={onMediaLoad}
                />
              ),
            )}
          </ol>
        )}
      </div>
      {away ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <IconButton
            aria-label="Jump to the newest message"
            tooltip
            variant="outline"
            className="pointer-events-auto rounded-full bg-surface shadow-[var(--depth-sm)]"
            icon={<ArrowDownIcon />}
            onClick={toBottom}
          />
        </div>
      ) : null}
    </div>
  );
}

const MessageRow = memo(function MessageRow({
  event,
  runStart,
  runEnd,
  resolveMediaUrl,
  onOpenImage,
  onReply,
  onMediaLoad,
}: {
  event: ChatEvent;
  runStart: boolean;
  runEnd: boolean;
  resolveMediaUrl: ResolveMediaUrl;
  onOpenImage?: ChatTimelineProps["onOpenImage"];
  onReply?: ChatTimelineProps["onReply"];
  onMediaLoad: () => void;
}) {
  if (event.kind === "notice")
    return (
      <li className="my-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <InfoIcon className="size-3.5" aria-hidden />
        <span className="break-words">{event.body}</span>
      </li>
    );
  const fromOwn = event.sender.isOwn;
  return (
    <li
      data-event-id={event.id}
      className={cn(
        "group/msg relative flex min-w-0 flex-col",
        fromOwn ? "items-end" : "items-start",
        runStart ? "mt-3" : "mt-0.5",
      )}
    >
      {runStart ? (
        <span className="mb-0.5 flex items-center gap-1.5 px-1 text-xs font-medium text-muted-foreground">
          {event.sender.displayName}
          {event.sender.badge}
        </span>
      ) : null}
      <div
        className={cn(
          "relative max-w-[min(82%,36rem)] min-w-0 rounded-2xl text-sm",
          event.kind === "image" ? "" : "px-3 py-2",
          fromOwn ? "bg-brand-soft" : "bg-surface-sunken",
          event.failed && "ring-1 ring-destructive/60",
          event.pending && "opacity-70",
        )}
      >
        {event.replyTo ? (
          <div className="mb-1 border-s-2 border-edge ps-2 text-xs text-muted-foreground">
            <span className="font-medium">
              {event.replyTo.displayName ?? "Earlier message"}
            </span>
            <span className="line-clamp-1 break-words">
              {event.replyTo.body ?? "Original message is too far back"}
            </span>
          </div>
        ) : null}
        <MessageBody
          event={event}
          resolveMediaUrl={resolveMediaUrl}
          onOpenImage={onOpenImage}
          onMediaLoad={onMediaLoad}
        />
        {onReply && event.kind !== "redacted" && !event.pending ? (
          <div
            className={cn(
              "absolute -top-3 opacity-0 transition-opacity group-focus-within/msg:opacity-100 group-hover/msg:opacity-100",
              fromOwn ? "-start-10" : "-end-10",
            )}
          >
            <IconButton
              aria-label={`Reply to ${event.sender.displayName}`}
              tooltip
              variant="outline"
              size="sm"
              className="bg-surface"
              icon={<ReplyIcon />}
              onClick={() => onReply(event)}
            />
          </div>
        ) : null}
      </div>
      {event.reactions.length > 0 ? (
        <ul aria-label="Reactions" className="mt-1 flex flex-wrap gap-1">
          {event.reactions.map((r) => (
            <li
              key={r.key}
              className={cn(
                "rounded-full border border-edge bg-surface px-2 py-0.5 text-xs",
                r.mine && "border-primary",
              )}
            >
              {r.key} {r.count}
            </li>
          ))}
        </ul>
      ) : null}
      {event.failed ? (
        <span className="mt-0.5 px-1 text-xs text-destructive">Not sent</span>
      ) : runEnd ? (
        <span className="mt-0.5 px-1 text-[11px] text-muted-foreground">
          <LocalTime
            value={event.ts}
            format={{ hour: "numeric", minute: "2-digit" }}
          />
        </span>
      ) : null}
    </li>
  );
});

function MessageBody({
  event,
  resolveMediaUrl,
  onOpenImage,
  onMediaLoad,
}: {
  event: ChatEvent;
  resolveMediaUrl: ResolveMediaUrl;
  onOpenImage?: ChatTimelineProps["onOpenImage"];
  onMediaLoad: () => void;
}) {
  if (event.kind === "redacted")
    return (
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <BanIcon className="size-3.5" aria-hidden />
        Message removed
      </span>
    );
  if (event.kind === "image")
    return (
      <ChatImage
        event={event}
        resolveMediaUrl={resolveMediaUrl}
        onOpenImage={onOpenImage}
        onLoad={onMediaLoad}
      />
    );
  if (event.kind === "file")
    return <ChatFile event={event} resolveMediaUrl={resolveMediaUrl} />;
  return <p className="break-words whitespace-pre-wrap">{event.body}</p>;
}

function ChatImage({
  event,
  resolveMediaUrl,
  onOpenImage,
  onLoad,
}: {
  event: ChatEvent;
  resolveMediaUrl: ResolveMediaUrl;
  onOpenImage?: ChatTimelineProps["onOpenImage"];
  onLoad: () => void;
}) {
  const src = resolveMediaUrl(event.media?.url);
  const name = event.media?.name || "Picture";
  if (!src)
    return (
      <span className="flex h-40 w-56 items-center justify-center gap-2 rounded-xl bg-muted text-xs text-muted-foreground">
        <ImageIcon className="size-4" aria-hidden />
        Loading picture…
      </span>
    );
  return (
    <button
      type="button"
      aria-label={`Open picture ${name}`}
      className="block overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
      onClick={(e) => onOpenImage?.(event, src, e.currentTarget)}
    >
      <img
        src={src}
        alt={name}
        onLoad={onLoad}
        className="max-h-80 max-w-60 object-cover"
      />
    </button>
  );
}

function ChatFile({
  event,
  resolveMediaUrl,
}: {
  event: ChatEvent;
  resolveMediaUrl: ResolveMediaUrl;
}) {
  const src = resolveMediaUrl(event.media?.url);
  const name = event.media?.name || event.body || "File";
  return (
    <span className="flex min-w-0 items-center gap-2">
      <FileTextIcon
        className="size-5 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <span className="grid min-w-0">
        <span className="truncate font-medium">{name}</span>
        <span className="text-xs text-muted-foreground">
          {event.media?.size ? formatBytes(event.media.size) : "File"}
        </span>
      </span>
      {src ? (
        <a
          href={src}
          download={name}
          target="_blank"
          rel="noreferrer"
          className="ms-2 shrink-0 text-xs font-medium underline underline-offset-2"
        >
          Open
        </a>
      ) : null}
    </span>
  );
}
