"use client";

import { useState } from "react";

import { MoneyField } from "@/registry/bases/radix/components/money-field";

export default function MoneyFieldDemo() {
  const [refund, setRefund] = useState<number | null>(null);
  const [expense, setExpense] = useState<number | null>(123450);
  const [yen, setYen] = useState<number | null>(4800);

  return (
    <div className="grid w-full max-w-sm gap-5">
      <MoneyField
        label="Refund amount"
        value={refund}
        onChange={setRefund}
        currency="USD"
        locale="en-US"
        max={12000}
        maxHint={(max) => `Up to ${max} available`}
        shortcuts={[
          { id: "max", label: "Use max", value: 12000 },
          { id: "half", label: "Half", value: 6000 },
        ]}
      />
      <MoneyField
        label="Expense amount"
        value={expense}
        onChange={setExpense}
        currency="EUR"
        locale="de-DE"
        optional
      />
      <MoneyField
        label="Price in yen"
        value={yen}
        onChange={setYen}
        currency="JPY"
        locale="en-US"
      />
    </div>
  );
}
