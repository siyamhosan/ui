"use client";

import { useRef, useState } from "react";

import {
  StepUpDialog,
  type StepUpResult,
} from "@/registry/bases/radix/components/step-up-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Rows({ rows }: { rows: [string, string, string][] }) {
  return (
    <dl className="grid gap-1.5 rounded-md border border-edge bg-muted/40 p-3 text-sm">
      {rows.map(([name, from, to]) => (
        <div key={name} className="flex flex-wrap items-baseline gap-x-2">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="font-medium">
            <span className="text-muted-foreground line-through">{from}</span>
            {" to "}
            {to}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function StepUpDialogDemo() {
  const [open, setOpen] = useState<"role" | "budget" | "token" | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const tries = useRef(0);
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);

  const close = (next: boolean) => {
    if (!next) setOpen(null);
  };

  const verifyRole = async (secret: string): Promise<StepUpResult> => {
    await wait(500);
    if (secret !== "correct horse") {
      return { ok: false, reason: "wrong-secret" };
    }
    setDone("Maya Chen is now an Owner.");
    return { ok: true };
  };

  const verifyBudget = async (secret: string): Promise<StepUpResult> => {
    await wait(500);
    if (secret === "1234") {
      tries.current = 0;
      setDone("Budget lowered to 3,700.");
      return { ok: true };
    }
    tries.current += 1;
    if (tries.current >= 3) {
      const until = new Date(Date.now() + 30_000);
      setLockedUntil(until);
      return { ok: false, reason: "locked", until };
    }
    return {
      ok: false,
      reason: "wrong-secret",
      attemptsLeft: 3 - tries.current,
    };
  };

  const verifyToken = async (secret: string): Promise<StepUpResult> => {
    await wait(500);
    if (secret === "123456") {
      setDone("Token deleted.");
      return { ok: true };
    }
    return secret.endsWith("0")
      ? {
          ok: false,
          reason: "error",
          message: "The service is unavailable. Try again.",
        }
      : { ok: false, reason: "wrong-secret" };
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={() => setOpen("role")}>
          Make owner
        </Button>
        <Button variant="outline" onClick={() => setOpen("budget")}>
          Lower budget
        </Button>
        <Button variant="outline" onClick={() => setOpen("token")}>
          Delete token
        </Button>
      </div>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {done}
      </p>

      <StepUpDialog
        open={open === "role"}
        onOpenChange={close}
        title="Make Maya an owner?"
        description="Owners can manage billing and remove other members. Enter your password to continue. Hint: correct horse."
        confirmLabel="Make owner"
        pendingLabel="Changing..."
        secret={{ kind: "password" }}
        preview={<Rows rows={[["Role", "Editor", "Owner"]]} />}
        warnings={["This gives access to billing."]}
        onVerify={verifyRole}
      />
      <StepUpDialog
        open={open === "budget"}
        onOpenChange={close}
        title="Lower the project budget"
        description="Enter your PIN. Hint: 1234. Three wrong tries lock it for 30 seconds."
        confirmLabel="Lower budget"
        secret={{ kind: "pin", length: 4 }}
        preview={<Rows rows={[["Budget", "4,200", "3,700"]]} />}
        maxAttempts={3}
        lockedUntil={lockedUntil}
        onVerify={verifyBudget}
      />
      <StepUpDialog
        open={open === "token"}
        onOpenChange={close}
        title="Delete API token"
        description="Enter the 6-digit code. Hint: 123456."
        confirmLabel="Delete token"
        pendingLabel="Deleting..."
        destructive
        secret={{ kind: "otp", length: 6 }}
        preview={<Rows rows={[["Token", "ci-deploy", "Deleted"]]} />}
        onVerify={verifyToken}
      />
    </div>
  );
}
