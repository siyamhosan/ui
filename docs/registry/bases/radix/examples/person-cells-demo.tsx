import {
  EmailCell,
  GamePlayerIdCell,
  PersonCell,
  PhoneCell,
  PrivateCell,
} from "@/registry/bases/radix/components/person-cells";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

const people = [
  {
    name: "Maya Okafor",
    secondary: "Captain",
    id: "MO-48213",
    email: "maya@example.com",
    phone: "+44 20 7946 0101",
    notes: "Prefers morning slots",
    notesHidden: false,
  },
  {
    name: "Jonas Lind",
    secondary: "Substitute",
    id: null,
    email: "jonas@example.com",
    phone: null,
    notes: "Needs a visa letter",
    notesHidden: true,
  },
];

export default function PersonCellsDemo() {
  return (
    <Table className="w-full max-w-2xl">
      <TableHeader>
        <TableRow>
          <TableHead>Person</TableHead>
          <TableHead>Player ID</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Notes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((p) => (
          <TableRow key={p.name}>
            <TableCell>
              <PersonCell name={p.name} secondary={p.secondary} />
            </TableCell>
            <TableCell>
              <GamePlayerIdCell id={p.id} />
            </TableCell>
            <TableCell>
              <EmailCell email={p.email} />
            </TableCell>
            <TableCell>
              <PhoneCell phone={p.phone} />
            </TableCell>
            <TableCell>
              <PrivateCell value={p.notes} hidden={p.notesHidden} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
