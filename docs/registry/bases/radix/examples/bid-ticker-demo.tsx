import {
  BidTicker,
  type BidTickerEntry,
} from "@/registry/bases/radix/components/bid-ticker";

const ENTRIES: BidTickerEntry[] = [
  {
    id: "1",
    amount: "16,500",
    who: "Blue Herons",
    colour: "#3b82f6",
    at: "19:42:08.214",
  },
  {
    id: "2",
    amount: "16,000",
    who: "Red Wolves",
    colour: "#ef4444",
    at: "19:42:03.871",
    mark: "desk",
  },
  {
    id: "3",
    amount: "15,500",
    who: "Green Owls",
    colour: "#22c55e",
    at: "19:41:58.002",
    refused: "Over budget",
  },
  {
    id: "4",
    amount: "15,000",
    who: "Blue Herons",
    colour: "#3b82f6",
    at: "19:41:51.640",
    voided: true,
  },
  {
    id: "5",
    amount: "14,000",
    who: "Red Wolves",
    colour: "#ef4444",
    at: "19:41:40.119",
  },
];

export default function BidTickerDemo() {
  return <BidTicker className="w-full max-w-md" entries={ENTRIES} />;
}
