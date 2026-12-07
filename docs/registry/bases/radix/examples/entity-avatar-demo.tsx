import {
  AvatarStack,
  EntityAvatar,
} from "@/registry/bases/radix/components/entity-avatar";

export default function EntityAvatarDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-end gap-3">
        <EntityAvatar name="Ana Costa" size="xs" />
        <EntityAvatar name="Ben Okafor" size="sm" />
        <EntityAvatar name="Chen Wei" size="md" />
        <EntityAvatar name="Dara Novak" size="lg" />
        <EntityAvatar name="Acme Studio" size="xl" shape="square" />
        <EntityAvatar name="Unknown" size="lg" fallback="muted" />
      </div>
      <AvatarStack
        max={4}
        size="md"
        items={[
          { id: "1", name: "Ana Costa" },
          { id: "2", name: "Ben Okafor" },
          { id: "3", name: "Chen Wei" },
          { id: "4", name: "Dara Novak" },
          { id: "5", name: "Eli Park" },
          { id: "6", name: "Fay Lund" },
        ]}
      />
    </div>
  );
}
