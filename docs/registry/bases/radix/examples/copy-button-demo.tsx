import { CopyButton } from "@/registry/bases/radix/components/copy-button";

export default function CopyButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <CopyButton value="tm_8f2a91c4" label="Copy team id" />
      <CopyButton
        variant="inline"
        value="tm_8f2a91c4-7be1-4c30-9d2a-0e5f6a1b2c3d"
        display="tm_8f2a91c4…2c3d"
        label="Copy team id"
      />
      <CopyButton
        variant="text"
        label="Copy invite link"
        value="https://example.com/invite/abc123"
      />
    </div>
  );
}
