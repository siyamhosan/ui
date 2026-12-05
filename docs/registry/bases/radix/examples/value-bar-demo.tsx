import { ValueBar } from "@/registry/bases/radix/components/value-bar";

const TEAMS = [
  { name: "Harbor Foxes", points: 48 },
  { name: "Iron Owls", points: 41 },
  { name: "Night Market", points: 29 },
  { name: "Tide Riders", points: 12 },
];

export default function ValueBarDemo() {
  return (
    <ul className="w-full max-w-xs divide-y rounded-lg border">
      {TEAMS.map((team) => (
        <li
          key={team.name}
          className="flex items-center justify-between px-3 py-2 text-sm"
        >
          {team.name}
          <ValueBar value={team.points} max={48}>
            {team.points} pts
          </ValueBar>
        </li>
      ))}
    </ul>
  );
}
