import type { Registry } from "shadcn/schema";

export const hooks: Registry["items"] = [
  {
    name: "use-mobile",
    type: "registry:hook",
    files: [{ path: "hooks/use-mobile.ts", type: "registry:hook" }],
  },
  {
    name: "use-now",
    type: "registry:hook",
    files: [{ path: "hooks/use-now.ts", type: "registry:hook" }],
  },
];
