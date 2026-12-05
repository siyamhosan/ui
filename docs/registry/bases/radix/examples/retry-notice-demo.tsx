"use client";

import { useState } from "react";

import { RetryNotice } from "@/registry/bases/radix/components/retry-notice";

function useFakeRetry() {
  const [retrying, setRetrying] = useState(false);
  const retry = () => {
    setRetrying(true);
    setTimeout(() => setRetrying(false), 900);
  };
  return [retrying, retry] as const;
}

export default function RetryNoticeDemo() {
  const [checking, check] = useFakeRetry();
  const [loading, load] = useFakeRetry();

  return (
    <div className="grid w-full max-w-xl gap-3">
      <RetryNotice
        title="The venue list could not be checked"
        retryLabel="Check again"
        onRetry={check}
        retrying={checking}
      >
        The preview below does not warn about double bookings.
      </RetryNotice>
      <RetryNotice
        tone="error"
        title="Schedules did not load"
        onRetry={load}
        retrying={loading}
      >
        The schedule service is unavailable right now. Try again in a moment.
      </RetryNotice>
    </div>
  );
}
