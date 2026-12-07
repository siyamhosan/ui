import { CalendarIcon, MapPinIcon } from "lucide-react";

import {
  MetaGroup,
  MetaItem,
  MetaList,
} from "@/registry/bases/radix/components/meta-list";

export default function MetaListDemo() {
  return (
    <div className="w-full max-w-md">
      <MetaList>
        <MetaGroup title="Event" count={4}>
          <MetaItem label="Event id" mono copy>
            ev_01HZX8Q4K2
          </MetaItem>
          <MetaItem label="Starts" icon={<CalendarIcon />}>
            12 June 2026, 18:00
          </MetaItem>
          <MetaItem label="Venue" icon={<MapPinIcon />} onEdit={() => {}}>
            Riverside Hall
          </MetaItem>
          <MetaItem label="Notes" placeholder="No notes" />
        </MetaGroup>
      </MetaList>
    </div>
  );
}
