import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/bases/radix/ui/tabs";

export default function TabsLineDemo() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-sm">
      <TabsList variant="line">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="schedule">Schedule</TabsTrigger>
        <TabsTrigger value="attendees">Attendees</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-sm text-muted-foreground">
        Spring Summit runs for two days at Harbour Hall.
      </TabsContent>
      <TabsContent value="schedule" className="text-sm text-muted-foreground">
        Doors open at 9:00. The first talk starts at 9:30.
      </TabsContent>
      <TabsContent value="attendees" className="text-sm text-muted-foreground">
        240 people have registered so far.
      </TabsContent>
    </Tabs>
  );
}
