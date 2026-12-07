import type { Registry } from "shadcn/schema";

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { registries, type RegistryBase } from "@/registry/registry";

type RegistryItem = Registry["items"][number];

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const LOCAL_IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*["']@\/([^"']+)["']/g;
const ICONS = "registry/icons/icon-placeholder";
const INIT_FILES = new Set(["lib/utils.ts"]);
const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];
// TODO: https://linear.app/gamepad/issue/BASE-504 Examples name dice items
// without `@ui/` and skip the components they import, so only their own
// files and `@ui/` dependencies are checked until they're fixed.
const PARTLY_CHECKED_TYPES = new Set(["registry:example"]);

const bases = Object.keys(registries) as RegistryBase[];

describe.each(bases)("%s registry", (base) => {
  const items = registries[base].items;

  it.each(items.map((item) => [item.name, item] as const))(
    "%s ships or depends on every file it imports",
    (_, item) => {
      const problems = findUnresolvedImports(base, item).filter(
        (problem) =>
          !PARTLY_CHECKED_TYPES.has(item.type) ||
          problem.startsWith("@ui/") ||
          problem.endsWith("doesn't exist"),
      );
      expect(problems).toEqual([]);
    },
  );
});

describe("findUnresolvedImports", () => {
  it("flags a file the item imports but doesn't ship", () => {
    const item: RegistryItem = {
      name: "input-group",
      type: "registry:ui",
      dependencies: [],
      registryDependencies: ["@ui/button", "@ui/textarea"],
      files: [{ path: "ui/input-group.tsx", type: "registry:ui" }],
    };
    expect(findUnresolvedImports("radix", item)).toEqual([
      "ui/input.tsx is imported but not shipped",
    ]);
  });

  it("flags an @ui dependency the registry doesn't serve", () => {
    const item: RegistryItem = {
      name: "synthetic-item",
      type: "registry:ui",
      dependencies: [],
      registryDependencies: ["@ui/use-missing"],
      files: [],
    };
    expect(findUnresolvedImports("radix", item)).toEqual([
      "@ui/use-missing is not a radix registry item",
    ]);
  });
});

function findUnresolvedImports(base: RegistryBase, item: RegistryItem) {
  const items = new Map(
    registries[base].items.map((entry) => [entry.name, entry]),
  );
  const shadcnNames = getShadcnNames(base, items);
  const problems = new Set<string>();
  const provided = new Set(INIT_FILES);

  for (const file of item.files ?? []) provided.add(file.path);

  const queue = [...(item.registryDependencies ?? [])];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const dependency = queue.shift() ?? "";
    if (seen.has(dependency)) continue;
    seen.add(dependency);

    if (dependency.startsWith("@ui/")) {
      const name = dependency.slice("@ui/".length);
      const target = items.get(name);
      if (!target) {
        problems.add(`${dependency} is not a ${base} registry item`);
        continue;
      }
      for (const file of target.files ?? []) provided.add(file.path);
      queue.push(...(target.registryDependencies ?? []));
    } else if (shadcnNames.has(dependency)) {
      provided.add(`ui/${dependency}.tsx`);
      provided.add(`hooks/${dependency}.ts`);
    } else if (items.has(dependency)) {
      problems.add(
        `${dependency} resolves against shadcn's registry; use @ui/${dependency}`,
      );
    } else if (!/^(?:@|https?:)/.test(dependency)) {
      problems.add(`${dependency} is not a shadcn or ${base} registry item`);
    }
  }

  for (const file of item.files ?? []) {
    const source = path.join(ROOT, "registry", "bases", base, file.path);
    if (!existsSync(source)) {
      problems.add(`${file.path} is listed but doesn't exist`);
      continue;
    }
    for (const [, specifier = ""] of readFileSync(source, "utf8").matchAll(
      LOCAL_IMPORT,
    )) {
      if (specifier === ICONS) continue;
      const local = getLocalPath(base, specifier);
      if (local === null) {
        problems.add(`@/${specifier} is outside the ${base} registry`);
        continue;
      }
      if (!provided.has(local)) {
        problems.add(`${local} is imported but not shipped`);
      }
    }
  }
  return [...problems].sort();
}

function getLocalPath(base: RegistryBase, specifier: string) {
  const prefix = `registry/bases/${base}/`;
  if (!specifier.startsWith(prefix)) return null;
  const relative = specifier.slice(prefix.length).replace(/^ui-rtl\//, "ui/");
  const extension = EXTENSIONS.find((candidate) =>
    existsSync(path.join(ROOT, prefix, relative + candidate)),
  );
  return relative + (extension ?? "");
}

function getShadcnNames(base: RegistryBase, items: Map<string, RegistryItem>) {
  const names = new Set<string>();
  for (const dir of ["ui", "hooks"]) {
    const files = readdirNames(path.join(ROOT, "registry", "bases", base, dir));
    for (const name of files) if (!items.has(name)) names.add(name);
  }
  return names;
}

function readdirNames(dir: string) {
  return readdirSync(dir)
    .filter((file) => /^[a-z0-9-]+\.tsx?$/.test(file))
    .map((file) => file.replace(/\.tsx?$/, ""));
}
