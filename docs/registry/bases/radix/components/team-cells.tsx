"use client";

import {
  cellText,
  countryName,
  EMPTY_CELL,
  safeHref,
  socialLabel,
  whatsappHref,
} from "@/registry/bases/radix/components/entity-cells-logic";
import {
  EntityIdentity,
  externalLinkProps,
} from "@/registry/bases/radix/components/entity-identity";

export function TeamCell(props: {
  name: string | null | undefined;
  logoUrl?: string | null;
  /** The logo's small copy (falls back to `logoUrl`). */
  logoThumbUrl?: string | null;
  tag?: string | null;
  href?: string;
  /** Shown when there is no team. */
  empty?: string;
}) {
  if (!props.name)
    return (
      <span className="text-muted-foreground">{props.empty ?? EMPTY_CELL}</span>
    );
  return (
    <EntityIdentity
      name={props.name}
      imageUrl={props.logoUrl}
      thumbUrl={props.logoThumbUrl}
      secondary={props.tag || undefined}
      shape="square"
      size="sm"
      href={props.href}
    />
  );
}

export function WhatsAppCell(props: { phone: string | null | undefined }) {
  const href = whatsappHref(props.phone);
  if (!href) return cellText(props.phone);
  return (
    <a
      href={href}
      {...externalLinkProps(true)}
      className="underline-offset-2 hover:underline"
    >
      {props.phone?.trim()}
    </a>
  );
}

export function SocialLinksCell(props: {
  links: readonly { label?: string; href: string }[] | null | undefined;
}) {
  const links = props.links ?? [];
  if (links.length === 0) return EMPTY_CELL;
  return (
    <span className="flex min-w-0 flex-wrap gap-x-2">
      {links.map((l) => {
        const href = safeHref(l.href);
        return href ? (
          <a
            key={l.href}
            href={href}
            {...externalLinkProps(true)}
            className="underline-offset-2 hover:underline"
          >
            {socialLabel(l)}
          </a>
        ) : (
          <span key={l.href}>{socialLabel(l)}</span>
        );
      })}
    </span>
  );
}

export function CountryCell(props: { code: string | null | undefined }) {
  return countryName(props.code) ?? EMPTY_CELL;
}
