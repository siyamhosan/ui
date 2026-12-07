/**
 * @see https://github.com/shadcn-ui/ui/blob/main/apps/v4/lib/rehype.ts
 */

import fs from "node:fs";
import path from "node:path";
import { u } from "unist-builder";
import { visit } from "unist-util-visit";

import type { UnistNode, UnistTree } from "@/types/unist";

import { DEFAULT_BASE } from "@/lib/constants";
import { BASES } from "@/registry/bases";

function resolveExamplePath(name: string): string | null {
  for (const base of [DEFAULT_BASE, ...BASES.map((entry) => entry.name)]) {
    const p = path.join(
      process.cwd(),
      `registry/bases/${base}/examples/${name}.tsx`,
    );
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function normalizeSource(source: string): string {
  return source
    .replace(/@\/registry\/bases\/\w+\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/bases\/\w+\/components\//g, "@/components/")
    .replace(/@\/registry\/bases\/\w+\/lib\//g, "@/lib/")
    .replace(/@\/registry\/bases\/\w+\/hooks\//g, "@/hooks/")
    .replaceAll("export default", "export");
}

export function rehypeComponent() {
  return async (tree: UnistTree) => {
    visit(tree, (node: UnistNode) => {
      if (node.name !== "ComponentTabs") return;

      const name = getNodeAttributeByName(node, "name")?.value as string;
      if (!name) return;

      try {
        const filePath = resolveExamplePath(name);
        if (!filePath) {
          console.warn(
            `[rehype-component] Could not resolve example "${name}"`,
          );
          return;
        }

        const raw = fs.readFileSync(filePath, "utf8");
        const source = normalizeSource(raw);

        node.children?.push(
          u("element", {
            tagName: "pre",
            properties: { __src__: filePath },
            children: [
              u("element", {
                tagName: "code",
                properties: { className: ["language-tsx"] },
                children: [{ type: "text", value: source }],
              }),
            ],
          }),
        );
      } catch (error) {
        console.error(error);
      }
    });
  };
}

function getNodeAttributeByName(node: UnistNode, name: string) {
  return node.attributes?.find((attribute) => attribute.name === name);
}
