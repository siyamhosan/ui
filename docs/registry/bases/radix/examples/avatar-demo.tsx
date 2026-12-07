import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/registry/bases/radix/ui/avatar";

const MEMBERS = [
  { initials: "NB", className: "bg-cat-1/15 text-cat-1" },
  { initials: "OR", className: "bg-cat-2/15 text-cat-2" },
  { initials: "TK", className: "bg-cat-3/15 text-cat-3" },
  { initials: "LM", className: "bg-cat-4/15 text-cat-4" },
];

export default function AvatarDemo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-4">
        <Avatar size="sm">
          <AvatarFallback className="bg-cat-1/15 text-cat-1">NB</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback className="bg-cat-2/15 text-cat-2">OR</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback className="bg-cat-3/15 text-cat-3">TK</AvatarFallback>
          <AvatarBadge className="bg-success" />
        </Avatar>
      </div>
      <AvatarGroup>
        {MEMBERS.map((member) => (
          <Avatar key={member.initials} size="lg" className="bg-background">
            <AvatarFallback className={member.className}>
              {member.initials}
            </AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount className="bg-card">+8</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
