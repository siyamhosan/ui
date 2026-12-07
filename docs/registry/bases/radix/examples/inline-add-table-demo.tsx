"use client";

import { useRef, useState } from "react";

import { InlineAddTable } from "@/registry/bases/radix/components/inline-add-table";
import { Input } from "@/registry/bases/radix/ui/input";

type Header = { id: string; key: string; value: string };

export default function InlineAddTableDemo() {
  const seq = useRef(2);
  const [rows, setRows] = useState<Header[]>([
    { id: "h1", key: "X-Region", value: "eu-west" },
    { id: "h2", key: "", value: "" },
  ]);

  return (
    <div className="w-full max-w-xl">
      <InlineAddTable
        label="Request headers"
        itemLabel="header"
        rows={rows}
        onChange={setRows}
        makeRow={() => ({ id: `h${++seq.current}`, key: "", value: "" })}
        max={5}
        showErrors
        validate={(r) => ({
          key: r.key.trim() ? undefined : "Name required",
        })}
        columns={[
          {
            id: "key",
            header: "Name",
            width: "w-1/3",
            cell: (r, { inputProps, update }) => (
              <Input
                {...inputProps}
                value={r.key}
                onChange={(e) => update({ key: e.target.value })}
              />
            ),
          },
          {
            id: "value",
            header: "Value",
            cell: (r, { inputProps, update }) => (
              <Input
                {...inputProps}
                value={r.value}
                onChange={(e) => update({ value: e.target.value })}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
