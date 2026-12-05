import {
  freeFireRoleKey,
  ROLE_GLYPH_VIEWBOX,
  roleGlyphs,
} from "@/registry/bases/radix/lib/free-fire-role-glyphs";
import { cn } from "@/registry/bases/radix/lib/utils";

export function RoleIcon(props: {
  gameRole: string | null | undefined;
  /** px; default 16. */
  size?: number;
  className?: string;
}) {
  const key = freeFireRoleKey(props.gameRole);
  if (!key) return null;
  const size = props.size ?? 16;
  return (
    <svg
      data-slot="role-icon"
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox={ROLE_GLYPH_VIEWBOX}
      fill="currentColor"
      className={cn("shrink-0", props.className)}
    >
      {roleGlyphs[key].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function RoleName(props: { role: string | null | undefined }) {
  const role = props.role?.trim();
  if (!role) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <RoleIcon gameRole={role} />
      {role}
    </span>
  );
}
