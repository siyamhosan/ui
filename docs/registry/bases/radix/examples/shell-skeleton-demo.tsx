import { ShellSkeleton } from "@/registry/bases/radix/components/shell-skeleton";

export default function ShellSkeletonDemo() {
  return (
    <div className="h-80 w-full max-w-3xl overflow-hidden rounded-lg border border-edge">
      <ShellSkeleton />
    </div>
  );
}
