"use client";

import { useEffect } from "react";

import { AdminEmptyState } from "@/registry/bases/radix/components/admin-empty-state";
import { Button } from "@/registry/bases/radix/ui/button";

export function RouteError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(props.error);
  }, [props.error]);
  return (
    <div className="mx-auto w-full max-w-2xl p-4 md:p-6" role="alert">
      <AdminEmptyState
        title="Something went wrong"
        description={
          props.error.digest
            ? `Reference ${props.error.digest}. Try again, or reload the page.`
            : "Try again, or reload the page."
        }
        actions={
          <>
            <Button size="sm" onClick={props.reset}>
              Try again
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.location.reload()}
            >
              Reload
            </Button>
          </>
        }
      />
    </div>
  );
}
