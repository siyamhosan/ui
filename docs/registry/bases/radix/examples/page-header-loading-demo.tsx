import { PageHeader } from "@/registry/bases/radix/components/page-header";

export default function PageHeaderLoadingDemo() {
  return (
    <div className="w-full max-w-2xl">
      <PageHeader
        loading
        title="Projects"
        primary={{ id: "new", label: "New project" }}
        actions={[{ id: "export", label: "Export" }]}
      />
    </div>
  );
}
