import { ValueBar } from "@/registry/bases/radix/components/value-bar";

const PROJECTS = [
  { name: "Website redesign", tasks: 48 },
  { name: "Billing API", tasks: 41 },
  { name: "Mobile app", tasks: 29 },
  { name: "Docs refresh", tasks: 12 },
];

export default function ValueBarDemo() {
  return (
    <ul className="w-full max-w-xs divide-y rounded-lg border">
      {PROJECTS.map((project) => (
        <li
          key={project.name}
          className="flex items-center justify-between px-3 py-2 text-sm"
        >
          {project.name}
          <ValueBar value={project.tasks} max={48}>
            {project.tasks} tasks
          </ValueBar>
        </li>
      ))}
    </ul>
  );
}
