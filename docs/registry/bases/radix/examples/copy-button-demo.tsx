import { CopyButton } from "@/registry/bases/radix/components/copy-button";

export default function CopyButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <CopyButton value="id_8f2a91c4" label="Copy ID" />
      <CopyButton
        variant="inline"
        value="id_8f2a91c4-7be1-4c30-9d2a-0e5f6a1b2c3d"
        display="id_8f2a91c4…2c3d"
        label="Copy ID"
      />
      <CopyButton
        variant="text"
        label="Copy invite link"
        value="https://example.com/invite/abc123"
      />
    </div>
  );
}
