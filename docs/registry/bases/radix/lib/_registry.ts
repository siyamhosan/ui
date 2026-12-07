import type { Registry } from "shadcn/schema";

export const lib: Registry["items"] = [
  {
    name: "utils",
    type: "registry:lib",
    dependencies: ["cn"],
    files: [{ path: "lib/utils.ts", type: "registry:lib" }],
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
    name: "layout-tokens",
    type: "registry:lib",
    files: [{ path: "lib/layout-tokens.ts", type: "registry:lib" }],
  },
  {
    name: "money-core",
    type: "registry:lib",
    files: [{ path: "lib/money-core.ts", type: "registry:lib" }],
  },
  {
    name: "percent-text",
    type: "registry:lib",
    files: [{ path: "lib/percent-text.ts", type: "registry:lib" }],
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
