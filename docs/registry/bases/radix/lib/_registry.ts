import type { Registry } from "shadcn/schema";

export const lib: Registry["items"] = [
  {
    name: "utils",
    type: "registry:lib",
    dependencies: ["cn"],
    files: [{ path: "lib/utils.ts", type: "registry:lib" }],
  },
  {
    name: "chat-types",
    type: "registry:lib",
    files: [{ path: "lib/chat-types.ts", type: "registry:lib" }],
  },
  {
    name: "column-mapping-types",
    type: "registry:lib",
    files: [{ path: "lib/column-mapping-types.ts", type: "registry:lib" }],
  },
  {
    name: "flip-logic",
    type: "registry:lib",
    files: [{ path: "lib/flip-logic.ts", type: "registry:lib" }],
  },
  {
    name: "format-bytes",
    type: "registry:lib",
    files: [{ path: "lib/format-bytes.ts", type: "registry:lib" }],
  },
  {
    name: "free-fire-role-glyphs",
    type: "registry:lib",
    files: [{ path: "lib/free-fire-role-glyphs.ts", type: "registry:lib" }],
  },
  {
    name: "percent-text",
    type: "registry:lib",
    files: [{ path: "lib/percent-text.ts", type: "registry:lib" }],
  },
  {
    name: "shared-computer",
    type: "registry:lib",
    files: [{ path: "lib/shared-computer.ts", type: "registry:lib" }],
  },
  {
    name: "status-registry",
    type: "registry:lib",
    registryDependencies: ["@ui/status-tone-logic"],
    files: [{ path: "lib/status-registry.ts", type: "registry:lib" }],
  },
  {
    name: "use-delayed-pending",
    type: "registry:lib",
    files: [{ path: "lib/use-delayed-pending.ts", type: "registry:lib" }],
  },
  {
    name: "use-flip",
    type: "registry:lib",
    registryDependencies: ["@ui/flip-logic"],
    files: [{ path: "lib/use-flip.ts", type: "registry:lib" }],
  },
  {
    name: "zoned-datetime",
    type: "registry:lib",
    files: [{ path: "lib/zoned-datetime.ts", type: "registry:lib" }],
  },
];
