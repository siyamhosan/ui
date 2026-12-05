import {
  RoleIcon,
  RoleName,
} from "@/registry/bases/radix/components/role-icon";

export default function RoleIconDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
        {["Rusher", "Supporter", "Bomber", "Sniper", "Rifler", "Coach"].map(
          (role) => (
            <RoleName key={role} role={role} />
          ),
        )}
      </div>
      <div className="flex items-center gap-3 text-muted-foreground">
        <RoleIcon gameRole="Sniper" size={16} />
        <RoleIcon gameRole="Sniper" size={24} />
        <RoleIcon gameRole="Sniper" size={40} />
      </div>
    </div>
  );
}
