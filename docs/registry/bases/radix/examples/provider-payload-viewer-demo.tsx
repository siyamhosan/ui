"use client";

import { ProviderPayloadViewer } from "@/registry/bases/radix/components/provider-payload-viewer";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const raw = {
  payload: {
    event: "email.delivered",
    messageId: "msg_8f21c9",
    to: "captain@example.com",
    api_key: "demo_key_51Hxample",
    attempts: 1,
  },
  headers: [
    { name: "Content-Type", value: "application/json" },
    { name: "Authorization", value: "Bearer 9f1c2a77e0" },
  ],
};

export default function ProviderPayloadViewerDemo() {
  return (
    <div className="w-full max-w-xl">
      <ProviderPayloadViewer
        payload={{ ...raw.payload, api_key: "[redacted]" }}
        headers={raw.headers}
        ids={[{ label: "Message id", value: "msg_8f21c9" }]}
        label="Delivery webhook"
        onReveal={async () => {
          await wait(500);
          return raw;
        }}
      />
    </div>
  );
}
