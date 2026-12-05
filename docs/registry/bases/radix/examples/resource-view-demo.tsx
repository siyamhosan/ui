"use client";

import { useState } from "react";

import { ResourceView } from "@/registry/bases/radix/components/resource-view";

const EVENTS = [
  "Spring qualifier",
  "Regional final",
  "Community cup",
  "Winter open",
];

export default function ResourceViewDemo() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const items = EVENTS.filter((e) =>
    e.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const rows = items.slice((page - 1) * 2, page * 2);

  return (
    <div className="w-full max-w-xl">
      <ResourceView
        label="events"
        itemCount={rows.length}
        skeleton="list"
        search={{
          value: query,
          onChange: (value) => {
            setQuery(value);
            setPage(1);
          },
        }}
        filters={{
          active: query ? [{ key: "q", label: "Search", value: query }] : [],
          onRemove: () => setQuery(""),
          onClear: () => setQuery(""),
        }}
        pagination={{
          page,
          pageSize: 2,
          total: items.length,
          onPageChange: setPage,
        }}
        empty={{ title: "No events yet" }}
      >
        <ul className="divide-y divide-edge rounded-lg border border-edge bg-surface text-sm">
          {rows.map((event) => (
            <li key={event} className="px-3 py-2">
              {event}
            </li>
          ))}
        </ul>
      </ResourceView>
    </div>
  );
}
