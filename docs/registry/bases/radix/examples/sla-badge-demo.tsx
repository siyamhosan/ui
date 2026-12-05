import { SlaBadge } from "@/registry/bases/radix/components/sla-badge";

export default function SlaBadgeDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <SlaBadge ageMinutes={30} targetMinutes={240} />
      <SlaBadge ageMinutes={200} targetMinutes={240} />
      <SlaBadge ageMinutes={285} targetMinutes={240} />
    </div>
  );
}
