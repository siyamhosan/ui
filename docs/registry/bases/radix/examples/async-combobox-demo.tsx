"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import {
  AsyncCombobox,
  type SearchableItem,
} from "@/registry/bases/radix/components/async-combobox";
import { Label } from "@/registry/bases/radix/ui/label";

const cities: SearchableItem[] = [
  { id: "amsterdam", label: "Amsterdam" },
  { id: "berlin", label: "Berlin" },
  { id: "copenhagen", label: "Copenhagen" },
  { id: "dublin", label: "Dublin" },
  { id: "lisbon", label: "Lisbon" },
  { id: "madrid", label: "Madrid" },
  { id: "oslo", label: "Oslo" },
  { id: "vienna", label: "Vienna" },
];

const searchSource = {
  bootstrap: () => cities.slice(0, 4),
  search: async (query: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return cities.filter((city) =>
      city.label.toLowerCase().includes(query.toLowerCase()),
    );
  },
};

export default function AsyncComboboxDemo() {
  const [client] = useState(() => new QueryClient());
  const [city, setCity] = useState<SearchableItem | null>(null);

  return (
    <QueryClientProvider client={client}>
      <div className="grid w-full max-w-xs gap-2">
        <Label htmlFor="async-combobox-city">City</Label>
        <AsyncCombobox
          id="async-combobox-city"
          label="City"
          placeholder="Search cities"
          searchSource={searchSource}
          value={city}
          onChange={setCity}
          hasClear
        />
      </div>
    </QueryClientProvider>
  );
}
