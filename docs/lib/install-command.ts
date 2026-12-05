export function getInstallCommand(markdown: string) {
  const match = markdown.match(/npx shadcn@latest add "?(@ui\/[\w-]+)"?/);
  return match ? `npx shadcn@latest add ${match[1]}` : null;
}
