import { Amount, AmountRange } from "@/registry/bases/radix/components/amount";

export default function AmountDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-sm">
      <div className="flex items-center justify-between">
        <span>Top-up</span>
        <Amount value={12000} currency="USD" display="signed" tone="auto" />
      </div>
      <div className="flex items-center justify-between">
        <span>Charge</span>
        <Amount value={-2450} currency="USD" display="signed" tone="auto" />
      </div>
      <div className="flex items-center justify-between">
        <span>Pending charge</span>
        <Amount
          value={-900}
          currency="USD"
          display="signed"
          tone="auto"
          counted={false}
        />
      </div>
      <div className="flex items-center justify-between">
        <span>Plan price range</span>
        <AmountRange min={1200} max={4800} currency="USD" />
      </div>
      <div className="flex items-center justify-between">
        <span>Yearly revenue</span>
        <Amount value={123456789} currency="USD" notation="compact" />
      </div>
      <div className="flex items-center justify-between">
        <span>Invoice in euros (de)</span>
        <Amount value={123456} currency="EUR" locale="de-DE" />
      </div>
      <div className="flex items-center justify-between">
        <span>Whole yen</span>
        <Amount value={4800} currency="JPY" />
      </div>
      <div className="flex items-center justify-between">
        <span>Refund (accounting)</span>
        <Amount value={-1200} currency="USD" display="accounting" />
      </div>
      <div className="flex items-center justify-between">
        <span>No amount yet</span>
        <Amount value={null} currency="USD" />
      </div>
    </div>
  );
}
