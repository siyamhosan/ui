import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";

export default function SelectDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Select defaultValue="berlin">
        <SelectTrigger className="w-48" aria-label="Venue">
          <SelectValue placeholder="Select a venue" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Europe</SelectLabel>
            <SelectItem value="berlin">Berlin</SelectItem>
            <SelectItem value="lisbon">Lisbon</SelectItem>
            <SelectItem value="warsaw">Warsaw</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Americas</SelectLabel>
            <SelectItem value="austin">Austin</SelectItem>
            <SelectItem value="toronto">Toronto</SelectItem>
            <SelectItem value="lima" disabled>
              Lima
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger size="sm" className="w-36" aria-label="Status">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent size="sm">
          <SelectItem value="draft">Draft</SelectItem>
          <SelectItem value="live">Live</SelectItem>
          <SelectItem value="closed">Closed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
