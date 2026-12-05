import { PageLoader } from "@/registry/bases/radix/components/page-loader";

export default function PageLoaderDemo() {
  return (
    <div className="h-72 w-full max-w-md rounded-xl border border-edge">
      <PageLoader
        fullScreen={false}
        label="Checking your session"
        brand={<span className="text-lg font-semibold">Events Console</span>}
      />
    </div>
  );
}
