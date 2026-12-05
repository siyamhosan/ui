"use client";

import { privateText } from "@/registry/bases/radix/components/entity-cells-logic";
import { EntityIdentity } from "@/registry/bases/radix/components/entity-identity";

export function PersonCell(props: {
  name: string;
  photoUrl?: string | null;
  /** The photo's small copy (falls back to `photoUrl`). */
  photoThumbUrl?: string | null;
  secondary?: string;
  href?: string;
}) {
  return (
    <EntityIdentity
      name={props.name}
      imageUrl={props.photoUrl}
      thumbUrl={props.photoThumbUrl}
      secondary={props.secondary}
      size="sm"
      href={props.href}
    />
  );
}

export function GamePlayerIdCell(props: { id: string | null | undefined }) {
  return props.id?.trim() ? (
    <span className="font-mono text-sm">{props.id}</span>
  ) : (
    <span className="text-muted-foreground">None</span>
  );
}

export function PrivateCell(props: {
  value: string | null | undefined;
  hidden?: boolean;
}) {
  return privateText(props.hidden, props.value);
}

export function EmailCell(props: {
  email: string | null | undefined;
  hidden?: boolean;
}) {
  const email = props.email?.trim();
  if (props.hidden || !email) return privateText(props.hidden, email);
  return (
    <a
      href={`mailto:${email}`}
      className="block min-w-0 truncate underline-offset-2 hover:underline"
    >
      {email}
    </a>
  );
}

export function PhoneCell(props: {
  phone: string | null | undefined;
  hidden?: boolean;
}) {
  const phone = props.phone?.trim();
  if (props.hidden || !phone) return privateText(props.hidden, phone);
  return (
    <a
      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
      className="underline-offset-2 hover:underline"
    >
      {phone}
    </a>
  );
}
