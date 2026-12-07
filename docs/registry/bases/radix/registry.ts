import type { Registry } from "shadcn/schema";

import { blocks } from "./blocks/_registry";
import { components } from "./components/_registry";
import { examples } from "./examples/_registry";
import { hooks } from "./hooks/_registry";
import { internal } from "./internal/_registry";
import { lib } from "./lib/_registry";
import { styles } from "./styles/_registry";
import { ui } from "./ui/_registry";

export const registry: Registry = {
  name: "ui/radix",
  homepage: "https://ui.bzr.lt",
  items: [
    ...styles,
    ...ui,
    ...examples,
    ...lib,
    ...components,
    ...blocks,
    ...hooks,
    ...internal,
  ],
};
