import { DocsLayout } from "fumadocs-ui/layouts/docs";

import { SkipNav } from "@/components/skip-nav";
import { docsOptions } from "@/config/layout";

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <>
      <SkipNav href="#nd-page" />
      <DocsLayout {...docsOptions}>{children}</DocsLayout>
    </>
  );
}
