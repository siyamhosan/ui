"use client";

import { SearchIcon } from "lucide-react";
import { useState } from "react";

import { TextField } from "@/registry/bases/radix/components/text-field";

export default function TextFieldDemo() {
  const [name, setName] = useState("Spring Open");
  const [slug, setSlug] = useState("spring-open");
  const [search, setSearch] = useState("");
  const [token, setToken] = useState("evt_9f2c41a7d8");
  const [password, setPassword] = useState("");

  return (
    <div className="grid w-full max-w-md gap-4">
      <TextField
        label="Event name"
        description="Shown on the schedule and in emails."
        value={name}
        onChange={setName}
        clearable
        valid={name.trim().length > 3}
        error={name.trim() ? undefined : "Enter a name."}
      />
      <TextField
        label="Event address"
        prefix="events.example.com/"
        value={slug}
        onChange={setSlug}
        mono
      />
      <TextField
        label="Find a member"
        hideLabel
        placeholder="Find a member"
        leading={<SearchIcon />}
        kbd="/"
        value={search}
        onChange={setSearch}
      />
      <TextField
        label="API token"
        value={token}
        onChange={setToken}
        copyable
        mono
        readOnly
      />
      <TextField
        label="Password"
        type="password"
        optional
        value={password}
        onChange={setPassword}
      />
    </div>
  );
}
