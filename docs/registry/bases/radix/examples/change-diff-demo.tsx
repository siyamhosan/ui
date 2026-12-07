import { ChangeDiff } from "@/registry/bases/radix/components/change-diff";

const before = {
  status: "draft",
  dueAt: "2026-05-12 16:00",
  address: { city: "Lisbon", country: "Portugal" },
  owner: "Ada Lovelace",
  reviewer: "Grace Hopper",
  notes: "Needs a final review",
};

const after = {
  status: "draft",
  dueAt: "2026-05-13 18:30",
  address: { city: "Porto", country: "Portugal" },
  owner: "Ada Lovelace",
  reviewer: "Grace Hopper",
  pinned: true,
};

export default function ChangeDiffDemo() {
  return (
    <ChangeDiff
      className="w-full max-w-xl"
      before={before}
      after={after}
      labels={{
        status: "Status",
        dueAt: "Due date",
        "address.city": "City",
        "address.country": "Country",
        owner: "Owner",
        reviewer: "Reviewer",
        notes: "Notes",
        pinned: "Pinned",
      }}
    />
  );
}
