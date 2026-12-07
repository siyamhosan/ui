# [UI](https://ui.bzr.lt)

A shadcn/ui registry of components for admin apps and dashboards, built with React, Radix UI and Tailwind CSS. Copy-paste ready, and customizable.

## Development

Install dependencies, then start the docs site:

```bash
pnpm install
pnpm docs:dev
```

## Usage

Add the registry to `components.json` in a project that uses shadcn/ui:

```json
{
  "registries": {
    "@ui": "https://ui.bzr.lt/r/{style}/{name}.json"
  }
}
```

Install the theme once, then components by name:

```bash
npx shadcn@latest add @ui/theme
npx shadcn@latest add @ui/<name>
```

## Credits

UI is based on [Dice UI](https://diceui.com) by [sadmann7](https://github.com/sadmann7), licensed under the MIT License.

## Contributing

Please read the [contributing guide](CONTRIBUTING.md).
