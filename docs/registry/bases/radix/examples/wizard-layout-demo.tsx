"use client";

import { useState } from "react";

import {
  WizardLayout,
  type WizardStep,
} from "@/registry/bases/radix/components/wizard-layout";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/registry/bases/radix/ui/radio-group";

const CUSTOMERS = [
  { id: "north", name: "Northside Cycling Club", kind: "Member" },
  { id: "harbor", name: "Harbor Cleanup", kind: "Project" },
  { id: "lantern", name: "Lantern Workshop", kind: "Project" },
];

const PRICE = 40;

export default function WizardLayoutDemo() {
  const [current, setCurrent] = useState("customer");
  const [customer, setCustomer] = useState("");
  const [qty, setQty] = useState("2");
  const [done, setDone] = useState(false);

  const picked = CUSTOMERS.find((c) => c.id === customer);
  const count = Number(qty) || 0;
  const subtotal = count * PRICE;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;

  const steps: WizardStep[] = [
    {
      id: "customer",
      label: "Customer",
      summary: picked?.name,
      validate: () => (customer ? null : "Choose who the invoice is for."),
    },
    {
      id: "items",
      label: "Line items",
      summary: count ? `${count} items` : undefined,
      validate: () => (count > 0 ? null : "Enter at least one item."),
    },
    { id: "review", label: "Review" },
  ];

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge bg-background">
      <WizardLayout
        steps={steps}
        current={current}
        onStepChange={setCurrent}
        onFinish={() => setDone(true)}
        header={{
          title: "Create invoice",
          back: { href: "#", label: "Invoices" },
        }}
        state={done ? { kind: "success" } : undefined}
        width="narrow"
        finishLabel="Create invoice"
        nextLabel={(next) => `Continue to ${next.label.toLowerCase()}`}
        dirty={!done && Boolean(customer)}
        bottomBar="inline"
      >
        {current === "customer" ? (
          <RadioGroup
            value={customer}
            onValueChange={setCustomer}
            aria-label="Customer"
          >
            {CUSTOMERS.map((c) => (
              <Label
                key={c.id}
                htmlFor={`cust-${c.id}`}
                className="flex items-center gap-3 rounded-lg border border-edge bg-surface p-3 font-normal has-[[data-state=checked]]:border-primary"
              >
                <RadioGroupItem id={`cust-${c.id}`} value={c.id} />
                <span className="grid">
                  <span className="text-sm font-medium">{c.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {c.kind}
                  </span>
                </span>
              </Label>
            ))}
          </RadioGroup>
        ) : null}
        {current === "items" ? (
          <div className="grid gap-1.5">
            <Label htmlFor="qty">Hours of consulting at ${PRICE} each</Label>
            <Input
              id="qty"
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>
        ) : null}
        {current === "review" ? (
          <p className="text-sm text-muted-foreground">
            Check the totals, then create the invoice for {picked?.name}.
          </p>
        ) : null}
        <WizardLayout.Aside fromStep="review" title="Summary" collapsible>
          <dl className="grid grid-cols-2 gap-y-1">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="text-right tabular-nums">${subtotal.toFixed(2)}</dd>
            <dt className="text-muted-foreground">Tax</dt>
            <dd className="text-right tabular-nums">${tax.toFixed(2)}</dd>
            <dt className="font-medium">Total</dt>
            <dd className="text-right font-medium tabular-nums">
              ${(subtotal + tax).toFixed(2)}
            </dd>
          </dl>
        </WizardLayout.Aside>
        <WizardLayout.Success>
          <div className="grid gap-2 rounded-lg border border-edge bg-surface p-4">
            <h2 className="text-lg font-semibold">Invoice created</h2>
            <p className="text-sm text-muted-foreground">
              Sent to {picked?.name}.
            </p>
          </div>
        </WizardLayout.Success>
      </WizardLayout>
    </div>
  );
}
