import {
  CalendarIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/bases/radix/ui/alert";

export default function AlertDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert>
        <CalendarIcon />
        <AlertTitle>Registration opens Monday</AlertTitle>
        <AlertDescription>
          Attendees can sign up from 9:00 once the event is published.
        </AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Times use your local time zone</AlertTitle>
      </Alert>
      <Alert variant="success">
        <CircleCheckIcon />
        <AlertTitle>Event published</AlertTitle>
        <AlertDescription>Your changes are live.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Venue capacity almost reached</AlertTitle>
        <AlertDescription>
          12 seats left for the Friday session.
        </AlertDescription>
      </Alert>
      <Alert variant="danger">
        <CircleAlertIcon />
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>
          Check the card details and try again.
        </AlertDescription>
      </Alert>
    </div>
  );
}
