"use client";

import { useState } from "react";

import {
  AuthLayout,
  type AuthStatus,
} from "@/registry/bases/radix/components/auth-layout";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

const STATUSES: AuthStatus[] = [
  "ready",
  "loading",
  "expired-link",
  "success",
  "denied",
];

export default function AuthLayoutStatesDemo() {
  const [status, setStatus] = useState<AuthStatus>("ready");
  return (
    <div className="grid w-full gap-2">
      <div
        role="group"
        aria-label="Page state"
        className="flex flex-wrap gap-1.5"
      >
        {STATUSES.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={s === status ? "default" : "outline"}
            aria-pressed={s === status}
            onClick={() => setStatus(s)}
          >
            {s}
          </Button>
        ))}
      </div>
      <div className="h-[420px] overflow-auto rounded-lg border border-edge">
        <AuthLayout
          className="!min-h-full"
          status={status}
          title="Join the Atlas team"
          description="You were invited by Dana Whitfield."
          skeletonFields={2}
          legal={<span>Atlas Workspace</span>}
          states={{
            "expired-link": {
              description: "Ask a team admin to send a new invite.",
              actions: (
                <Button size="sm" onClick={() => setStatus("ready")}>
                  Request a new invite
                </Button>
              ),
            },
            success: {
              title: "Invite accepted",
              description: "You are now a member of Atlas.",
              actions: <Button size="sm">Open Atlas</Button>,
            },
            denied: {
              title: "You need Billing access",
              description:
                "You are signed in as sam@example.com, which does not have Billing access.",
              actions: (
                <>
                  <Button size="sm">Switch account</Button>
                  <Button size="sm" variant="outline">
                    Sign out
                  </Button>
                </>
              ),
            },
          }}
        >
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setStatus("success");
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                defaultValue="sam@example.com"
                readOnly
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="invite-password">Choose a password</Label>
              <Input
                id="invite-password"
                type="password"
                autoComplete="new-password"
              />
            </div>
            <Button type="submit">Accept invite</Button>
          </form>
        </AuthLayout>
      </div>
    </div>
  );
}
