import { SegmentBar } from "@/registry/bases/radix/components/segment-bar";

const STEPS = [
  { key: "landing", label: "On the landing page", value: 42 },
  { key: "sign-in", label: "Signing in", value: 18 },
  {
    key: "contact",
    label: "Contact details",
    value: 40,
    group: "Filling in the form",
  },
  {
    key: "payment",
    label: "Payment",
    value: 23,
    group: "Filling in the form",
  },
  { key: "check", label: "Checking before sending", value: 9 },
  { key: "status", label: "On the status page", value: 4 },
];

export default function SegmentBarDemo() {
  return (
    <div className="grid w-full max-w-md gap-6 rounded-lg border border-edge bg-surface p-4">
      <SegmentBar
        label="Visits by step"
        legend="list"
        size="md"
        segments={STEPS}
      />
      <SegmentBar
        label="Projects by status"
        segments={[
          { label: "Approved", value: 120, tone: "success" },
          { label: "Pending", value: 34, tone: "warning" },
          { label: "Rejected", value: 6, tone: "error" },
        ]}
      />
    </div>
  );
}
