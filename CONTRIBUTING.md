# Contributing to UI

Thank you for your interest in contributing to UI! This guide will help you get started with contributing to both our components and documentation.

## Project Structure

- `/docs/*` - Documentation website and component registry
  - `/app/*` - Next.js App Router pages
  - `/content/docs/*` - MDX documentation files, organized by base (radix/base)
  - `/components/*` - React components used in documentation
  - `/registry/bases/*` - Multi-base component registry
    - `/radix/*` - Radix UI based components
    - `/base/*` - Base UI based components
  - `/types/*` - TypeScript type definitions organized by base
  - `/styles/*` - Global styles and Tailwind CSS configurations

## Development Setup

Requires Node.js 22.13+ (24 recommended) and [pnpm](https://pnpm.io).

1. Fork the repository

2. Clone the repository:

   ```bash
   git clone https://github.com/siyamhosan/ui.git
   ```

3. Navigate to the project directory:

   ```bash
   cd ui
   ```

4. Install dependencies:

   ```bash
   pnpm install
   ```

5. Start the development server:

   ```bash
   pnpm dev
   ```

## Component Guidelines

### TypeScript

- Use TypeScript for all components
- Export proper type definitions
- Use interfaces over types where appropriate
- Provide comprehensive type documentation

### React Patterns

- Use functional components
- Implement proper prop types and defaults
- Use React Server Components where possible
- Follow the compound component pattern when appropriate

### Styling

- Use `style` prop for styling
- Keep the `primitive` components as headless as possible
- Follow the `primitive` composition model

### Accessibility

- Follow WAI-ARIA guidelines
- Include proper ARIA attributes
- Ensure keyboard navigation
- Test with screen readers

## Contributing to Documentation

### Writing Documentation

#### MDX Files

- Place new documentation in the appropriate directory under `/docs/content/docs/`
- Use MDX format for documentation files
- Include proper frontmatter with title, description, and other metadata
- Follow the existing documentation style and structure

#### Code Examples

- Include working examples for components and features
- Use TypeScript for all code examples
- Ensure examples are accessible and follow best practices
- Test examples locally before submitting

### Component Registry

UI supports multiple UI base libraries (Radix UI and Base UI). When adding new components:

1. Choose the appropriate base library:
   - **Radix UI**: Use for components built with `@radix-ui/react-*` primitives
   - **Base UI**: Use for components built with `@base-ui/react` primitives

2. Create component files in the appropriate base directory:
   - UI components: `/docs/registry/bases/[base]/ui/`
   - Examples: `/docs/registry/bases/[base]/examples/`
   - Hooks: `/docs/registry/bases/[base]/hooks/`
   - Utilities: `/docs/registry/bases/[base]/lib/`

3. Update the respective `_registry.ts` files in each directory

4. For Radix UI components:
   - Use `asChild` prop pattern with Slot primitive
   - Use `CompositionProps` and `EmptyProps` for type definitions
   - Import utilities from `@/registry/bases/radix/`

5. For Base UI components:
   - Use `render` prop pattern with `useRender` hook
   - Use `useRender.ComponentProps` and `EmptyProps` for type definitions
   - Import utilities from `@/registry/bases/base/`

6. Include proper documentation and types in `/docs/types/[base]/`

7. Test the component in isolation

The full recipe for adding a component is in [`docs/AGENTS.md`](docs/AGENTS.md).

### Style Guide

- Use clear, concise language
- Include code examples where appropriate
- Follow TypeScript best practices
- Use proper heading hierarchy
- Include proper accessibility information

## Testing

1. Write tests for your component:
   - Unit tests for utilities
   - Component tests with React Testing Library
   - Integration tests where necessary

2. Run tests:

   ```bash
   pnpm test
   ```

## Version Control

Use conventional commits with the following pattern:

### Commit Convention

Use the format: `type(scope): description`

**Examples:**

```text
feat(combobox): add grouped options
fix(dialog): restore focus on close
docs(button): update API documentation
refactor(utils): simplify class merging
test(select): add keyboard navigation tests
```

**Types:**

- `feat`: new feature
- `fix`: bug fix
- `docs`: documentation changes
- `refactor`: code refactoring
- `test`: adding or updating tests
- `chore`: maintenance tasks
- `perf`: performance improvements
- `style`: formatting, no logic change
- `ci`: continuous integration changes

**Scope:**

- Use the component name (e.g., `combobox`, `dialog`, `select`)
- Use `docs` for documentation-specific changes

## Code Style

- Lint with oxlint (`pnpm lint` / `pnpm lint:fix`)
- Format with oxfmt (`pnpm format` / `pnpm format:check`)
- Follow existing patterns in the codebase

## Submitting Changes

1. Create a new branch for your changes
2. Make your changes following the guidelines above
3. Test your changes locally
4. Submit a pull request titled in the commit format, since pull requests are squash-merged, with:
   - Clear description of changes
   - Screenshots/videos if UI changes
   - Updated tests
   - Documentation updates

## Need Help?

If you need help or have questions:

- Open an issue for component or documentation-related questions
- Review existing components and documentation for examples
