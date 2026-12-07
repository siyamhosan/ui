"use client";

import { KanbanSquareIcon } from "lucide-react";

import { AuthLayout } from "@/registry/bases/radix/components/auth-layout";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function AuthLayoutDemo() {
  return (
    <div className="[container-type:size] relative h-[460px] w-full overflow-auto rounded-lg border border-edge">
      <AuthLayout
        className="!min-h-full"
        title="Sign in to Acme Projects"
        description="Use your work email to continue."
        brand={
          <AuthLayout.Brand>
            <KanbanSquareIcon aria-hidden className="size-5" />
            Acme Projects
          </AuthLayout.Brand>
        }
        footer={
          <AuthLayout.Footer>
            <a href="#" className="underline underline-offset-4">
              Forgot password
            </a>
          </AuthLayout.Footer>
        }
        legal={
          <>
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
            <a href="#">Support</a>
          </>
        }
        aside={
          <AuthLayout.Aside>
            <KanbanSquareIcon aria-hidden className="mx-auto size-16" />
            <p className="text-sm text-muted-foreground">
              Plan, track and ship projects together.
            </p>
          </AuthLayout.Aside>
        }
      >
        <form className="grid gap-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-1.5">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete="current-password"
            />
          </div>
          <Button type="submit">Sign in</Button>
          <AuthLayout.Divider />
          <Button type="button" variant="outline">
            Continue with a magic link
          </Button>
        </form>
      </AuthLayout>
    </div>
  );
}
