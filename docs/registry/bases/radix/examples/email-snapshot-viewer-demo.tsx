import { EmailSnapshotViewer } from "@/registry/bases/radix/components/email-snapshot-viewer";

const HTML = `
<h2 style="margin:0 0 8px">Your invoice is ready</h2>
<p>Hi Alex, invoice <b>INV-1042</b> for $48.00 is ready.</p>
<p>It is due on 15 June 2026.</p>
<p><a href="#">View invoice</a></p>
`;

export default function EmailSnapshotViewerDemo() {
  return (
    <div className="w-full max-w-2xl">
      <EmailSnapshotViewer
        previewHeight={240}
        snapshot={{
          subject: "Your invoice for May",
          facts: [
            { label: "From", value: "billing@example.com" },
            { label: "To", value: "alex@example.com" },
          ],
          html: HTML,
          headers: [
            { name: "Message-ID", value: "<a1b2c3@example.com>" },
            { name: "Content-Type", value: "text/html; charset=utf-8" },
          ],
        }}
      />
    </div>
  );
}
