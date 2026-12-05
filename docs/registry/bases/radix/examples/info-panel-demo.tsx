"use client";

import { InfoPanel } from "@/registry/bases/radix/components/info-panel";
import {
  MetaGroup,
  MetaItem,
} from "@/registry/bases/radix/components/meta-list";

export default function InfoPanelDemo() {
  return (
    <InfoPanel
      title="Properties"
      description="Facts about this team."
      onEdit={() => {}}
      copyAll={"Team id: tm_01HZX8Q4K2\nTag: NOWL\nCountry: Finland"}
      className="w-full max-w-md"
    >
      <MetaGroup title="Identity">
        <MetaItem label="Team id" mono copy>
          tm_01HZX8Q4K2
        </MetaItem>
        <MetaItem label="Tag">NOWL</MetaItem>
        <MetaItem label="Country">Finland</MetaItem>
        <MetaItem label="Website" placeholder="No website" />
      </MetaGroup>
    </InfoPanel>
  );
}
