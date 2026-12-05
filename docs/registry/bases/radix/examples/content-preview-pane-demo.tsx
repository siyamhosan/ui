"use client";

import { ContentPreviewPane } from "@/registry/bases/radix/components/content-preview-pane";

export default function ContentPreviewPaneDemo() {
  return (
    <ContentPreviewPane
      className="w-full max-w-xl"
      kind="email"
      meta={[
        { label: "From", value: "Spring Cup <noreply@example.com>" },
        { label: "To", value: "All captains (24)" },
      ]}
      subject="Matchday 3 starts Saturday"
      body={
        <div className="grid gap-2">
          <p>Hi captain,</p>
          <p>
            Matchday 3 kicks off on Saturday at 18:00. Check in 15 minutes
            before your match.
          </p>
        </div>
      }
      onRefresh={() => {}}
      onSendTest={async () => {}}
    />
  );
}
