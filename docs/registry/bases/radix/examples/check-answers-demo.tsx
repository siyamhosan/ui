"use client";

import { CheckAnswers } from "@/registry/bases/radix/components/check-answers";

export default function CheckAnswersDemo() {
  return (
    <CheckAnswers
      className="w-full max-w-xl"
      description="Review the details before the event goes live."
      groups={[
        {
          id: "event",
          title: "Event",
          rows: [
            {
              id: "dates",
              label: "Dates",
              value: "12 to 14 May",
              onChange: () => {},
            },
            { id: "teams", label: "Team limit", value: "16 teams" },
          ],
        },
      ]}
      consequence="The event page becomes public and teams can register."
      submitLabel="Go live"
      confirm={{
        title: "Go live?",
        description: "Anyone with the link can see the event.",
        onConfirm: () => ({
          title: "Spring Cup is live",
          description: "Share the link with teams.",
        }),
      }}
    />
  );
}
