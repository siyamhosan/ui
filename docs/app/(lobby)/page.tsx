import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { getHomeJsonLd } from "@/lib/json-ld";
import {
  GITHUB_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/site";
import { Button } from "@/styles/radix-nova/ui/button";

export default function IndexPage(_props: PageProps<"/">) {
  return (
    <>
      <JsonLd data={getHomeJsonLd()} />
      <section className="mx-auto flex max-w-312 flex-col items-center gap-6 px-6 py-32 text-center">
        <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-6xl">
          {SITE_NAME}
        </h1>
        <p className="text-lg text-muted-foreground md:text-xl">
          {SITE_TAGLINE}
        </p>
        <p className="max-w-150 text-base leading-[1.55] text-muted-foreground">
          {SITE_DESCRIPTION}
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-4">
          <Button size="lg" asChild>
            <Link href="/docs">
              Get started
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </Button>
        </div>
      </section>
    </>
  );
}
