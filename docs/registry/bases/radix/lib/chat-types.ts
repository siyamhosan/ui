export type ChatSession = {
  homeserverUrl: string;
  serverName: string;
  userId: string;
  jwt: string;
  expiresAt: string;
};

export type ChatSummary = {
  id: string;
  kind: "team" | "admin" | "match" | "group";
  title: string;
  roomId: string | null;
  state: string;
  readOnly: boolean;
  canPost: boolean;
  /** When the chat opens and when it turns read-only (ISO). */
  opensAt?: string | null;
  startsAt?: string | null;
  readOnlyAt?: string | null;
  /** When an archived chat is deleted (ISO). */
  purgeAfter?: string | null;
  lastMessageAt?: string | null;
  lastSenderIsMe?: boolean;
};

export type ChatEventKind = "text" | "image" | "file" | "notice" | "redacted";

export type ChatReaction = {
  key: string;
  count: number;
  mine: boolean;
  /** My reaction event, so the UI can toggle it off with `redactOwn`. */
  myEventId?: string;
};

export type ChatEvent = {
  id: string;
  sender: {
    userId: string;
    displayName: string;
    isTeam: boolean;
    /** Short Team tag (`PHX`) from the member event. */
    teamTag?: string;
    captain?: boolean;
  };
  ts: number;
  kind: ChatEventKind;
  body: string;
  media?: {
    url: string;
    name: string;
    size: number;
    mime: string;
    w?: number;
    h?: number;
  };
  replyTo?: { id: string; displayName?: string; body?: string };
  reactions: ChatReaction[];
  /** True while a local echo is still sending. */
  pending?: boolean;
  /** True when a local echo failed to send. */
  failed?: boolean;
};

/** Plain shape the adapter produces from an SDK event; all logic works on this. */
export type RawEvent = {
  id: string;
  type: string;
  sender: string;
  ts: number;
  content: Record<string, unknown>;
  redacted: boolean;
  pending?: boolean;
  failed?: boolean;
};

export type ChatStatus = "idle" | "starting" | "ready" | "error" | "stopped";
