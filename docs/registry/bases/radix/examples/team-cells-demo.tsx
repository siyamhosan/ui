import {
  CountryCell,
  SocialLinksCell,
  TeamCell,
  WhatsAppCell,
} from "@/registry/bases/radix/components/team-cells";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

const TEAMS = [
  {
    name: "Harbor Foxes",
    tag: "HFX",
    phone: "+880 1700 000001",
    country: "BD",
    links: [
      { label: "Instagram", href: "https://www.example.com/harbor-foxes" },
    ],
  },
  {
    name: "Iron Owls",
    tag: "IOW",
    phone: "+1 555 010 0199",
    country: "US",
    links: [
      { href: "https://www.example.com/iron-owls" },
      { label: "Discord", href: "https://chat.example.com/iron-owls" },
    ],
  },
  {
    name: "Night Market",
    tag: undefined,
    phone: null,
    country: null,
    links: [],
  },
];

export default function TeamCellsDemo() {
  return (
    <Table containerClassName="max-w-2xl">
      <TableHeader>
        <TableRow>
          <TableHead>Team</TableHead>
          <TableHead>WhatsApp</TableHead>
          <TableHead>Social</TableHead>
          <TableHead>Country</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {TEAMS.map((team) => (
          <TableRow key={team.name}>
            <TableCell>
              <TeamCell name={team.name} tag={team.tag} />
            </TableCell>
            <TableCell>
              <WhatsAppCell phone={team.phone} />
            </TableCell>
            <TableCell>
              <SocialLinksCell links={team.links} />
            </TableCell>
            <TableCell>
              <CountryCell code={team.country} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
