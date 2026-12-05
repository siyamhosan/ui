"use client";

import type { ReactNode } from "react";

import { PlusIcon } from "lucide-react";

import {
  SelectableList,
  type SelectableListProps,
} from "@/registry/bases/radix/components/selectable-list";
import { SplitPane } from "@/registry/bases/radix/components/split-pane";
import { Button } from "@/registry/bases/radix/ui/button";

export function ListWithEditPanel<T>({
  list,
  selectedId,
  creating,
  onSelect,
  onCreate,
  onClose,
  renderPanel,
  newPanel,
  newLabel = "New",
  label,
  className,
}: {
  list: Omit<SelectableListProps<T>, "activeId" | "onActiveChange" | "label">;
  selectedId: string | null;
  creating: boolean;
  onSelect(id: string, item: T): void;
  onCreate(): void;
  /** Back button / after save: clear selection and creating in the caller. */
  onClose(): void;
  renderPanel(item: T): ReactNode;
  newPanel: ReactNode;
  newLabel?: string;
  /** Plural noun, e.g. "announcements". */
  label: string;
  className?: string;
}) {
  const selected =
    selectedId === null
      ? undefined
      : list.items.find((i) => list.getId(i) === selectedId);
  const hasSelection = creating || selected !== undefined;
  return (
    <SplitPane
      className={className}
      masterLabel={label}
      detailLabel={creating ? `New ${label}` : `Edit ${label}`}
      hasSelection={hasSelection}
      onBack={onClose}
      master={
        <div className="flex flex-col gap-2 p-2">
          <Button variant="outline" size="sm" onClick={onCreate}>
            <PlusIcon aria-hidden />
            {newLabel}
          </Button>
          <SelectableList
            {...list}
            label={label}
            activeId={creating ? null : selectedId}
            onActiveChange={onSelect}
          />
        </div>
      }
      detail={creating ? newPanel : selected ? renderPanel(selected) : null}
    />
  );
}
