import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Event settings</Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <PopoverHeader>
            <PopoverTitle>Capacity</PopoverTitle>
            <PopoverDescription>
              Set the maximum number of attendees for this event.
            </PopoverDescription>
          </PopoverHeader>
          <div className="grid grid-cols-3 items-center gap-2">
            <Label htmlFor="popover-capacity">Seats</Label>
            <Input
              id="popover-capacity"
              type="number"
              defaultValue={120}
              className="col-span-2 h-8"
            />
            <Label htmlFor="popover-waitlist">Waitlist</Label>
            <Input
              id="popover-waitlist"
              type="number"
              defaultValue={20}
              className="col-span-2 h-8"
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
