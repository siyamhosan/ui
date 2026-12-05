import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

const events = [
  { name: "Spring Summit", venue: "Harbour Hall", seats: 240, status: "Live" },
  { name: "Design Workshop", venue: "Studio 4", seats: 40, status: "Draft" },
  {
    name: "Community Meetup",
    venue: "Riverside Cafe",
    seats: 80,
    status: "Live",
  },
  { name: "Product Day", venue: "City Arena", seats: 600, status: "Closed" },
];

export default function TableDemo() {
  return (
    <Table containerClassName="w-full max-w-xl">
      <TableCaption>Upcoming events.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Event</TableHead>
          <TableHead>Venue</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Seats</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {events.map((event) => (
          <TableRow key={event.name}>
            <TableCell className="font-medium">{event.name}</TableCell>
            <TableCell>{event.venue}</TableCell>
            <TableCell>{event.status}</TableCell>
            <TableCell className="text-right">{event.seats}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right">960</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
