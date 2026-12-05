import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export function PageSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-7xl animate-in flex-col gap-4 p-4 duration-200 fade-in-0 fill-mode-backwards [animation-delay:250ms] md:p-6"
      aria-busy="true"
    >
      <output className="sr-only">Loading…</output>
      <Skeleton className="h-7 w-48" />
      <div className="flex gap-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="flex flex-col gap-2 rounded-xl border p-3">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    </div>
  );
}

export function ShellSkeleton() {
  return (
    <div className="flex min-h-svh w-full" aria-busy="true">
      <div className="hidden w-64 shrink-0 flex-col gap-3 border-r p-3 md:flex">
        <Skeleton className="h-6 w-24" />
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center gap-2 border-b px-3">
          <Skeleton className="size-7" />
          <Skeleton className="h-5 w-40" />
        </div>
        <PageSkeleton />
      </div>
    </div>
  );
}
