"use client";

import { useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { EditorLayout } from "@/registry/bases/radix/components/editor-layout";
import { TextField } from "@/registry/bases/radix/components/text-field";

export default function EditorLayoutInvoiceDemo() {
  const [client, setClient] = useState("");
  const [amount, setAmount] = useState("");
  const [created, setCreated] = useState(false);
  const dirty = client !== "" || amount !== "";

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge">
      <EditorLayout
        mode="create"
        title="New invoice"
        back={{ href: "#", label: "Invoices" }}
        dirty={dirty}
        saveLabel="Create invoice"
        asidePlacement="before"
        blockers={
          dirty && !client.trim()
            ? [
                {
                  id: "client",
                  text: "Enter a client.",
                  fieldId: "invoice-client",
                },
              ]
            : []
        }
        onSave={() => {
          setClient("");
          setAmount("");
          setCreated(true);
        }}
        onDiscard={() => {
          setClient("");
          setAmount("");
        }}
        sections={[
          { id: "invoice-client-section", label: "Client" },
          { id: "invoice-lines", label: "Line items" },
        ]}
      >
        {created ? (
          <EditorLayout.Banner>
            <Callout
              tone="success"
              compact
              dismissible
              onDismiss={() => setCreated(false)}
            >
              Invoice created. Add line items, then send it.
            </Callout>
          </EditorLayout.Banner>
        ) : null}
        <EditorLayout.Section id="invoice-client-section" title="Client">
          <TextField
            id="invoice-client"
            label="Client name"
            value={client}
            onChange={setClient}
          />
        </EditorLayout.Section>
        <EditorLayout.Section id="invoice-lines" title="Line items">
          <TextField
            id="invoice-amount"
            label="Amount"
            inputMode="decimal"
            value={amount}
            onChange={setAmount}
          />
        </EditorLayout.Section>
        <EditorLayout.Aside label="Totals" summaryLabel="Totals">
          <p className="text-sm">
            Total due: <strong>{amount ? `$${amount}` : "$0.00"}</strong>
          </p>
        </EditorLayout.Aside>
      </EditorLayout>
    </div>
  );
}
