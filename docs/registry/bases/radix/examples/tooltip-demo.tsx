import { PlusIcon } from "lucide-react";

import { Button } from "@/registry/bases/radix/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/bases/radix/ui/tooltip";

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label="New event">
              <PlusIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent>New event</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline">Hover me</Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Shown below the button</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
