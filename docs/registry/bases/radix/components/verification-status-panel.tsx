"use client";

import { RefreshCwIcon } from "lucide-react";

import {
  ActionMenu,
  type MenuAction,
} from "@/registry/bases/radix/components/action-menu";
import { splitDestructive } from "@/registry/bases/radix/components/action-menu-logic";
import { Callout } from "@/registry/bases/radix/components/callout";
import {
  type DnsColumns,
  type DnsRecord,
  DnsRecordsTable,
} from "@/registry/bases/radix/components/dns-records-table";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { ReadinessChecklist } from "@/registry/bases/radix/components/readiness-checklist";
import { RelativeTime } from "@/registry/bases/radix/components/relative-time";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import {
  isActionable,
  nextStepHint,
  stepsToChecklist,
  VERIFY,
  type VerifyState,
} from "@/registry/bases/radix/components/verification-logic";

export type { VerifyState } from "@/registry/bases/radix/components/verification-logic";

export type VerifiedDnsRecord = DnsRecord;

export function VerificationStatusPanel({
  host,
  state,
  records,
  steps,
  notice,
  error,
  lastCheckedAt,
  onCheck,
  checking,
  checkDisabledReason,
  recordColumns = "status",
  actions,
  className,
}: {
  host: string;
  state: VerifyState;
  records: readonly VerifiedDnsRecord[];
  steps?: readonly { id: string; label: string; done: boolean }[];
  /** Provider caveat shown above the records, e.g. "Keep the CNAME DNS-only". */
  notice?: { tone: "warning" | "info"; text: string };
  /** Last problem reported by the provider; shown in any state. */
  error?: string;
  lastCheckedAt?: string | null;
  onCheck: () => void;
  checking?: boolean;
  /** Why checking is not allowed (permission); the button is disabled and the reason shown. */
  checkDisabledReason?: string;
  /** Last column of the records table. */
  recordColumns?: DnsColumns;
  /** Overflow menu (disable, remove); destructive ones sort last. */
  actions?: readonly MenuAction[];
  className?: string;
}) {
  const v = VERIFY[state];
  const hint = nextStepHint(state, records.length > 0);
  return (
    <SectionCard
      data-slot="verification-status-panel"
      data-state={state}
      title={<span className="font-mono">{host}</span>}
      description={<output aria-live="polite">{hint}</output>}
      actions={
        <>
          <StatusBadge tone={v.tone} label={v.label} />
          {actions?.length ? (
            <ActionMenu
              groups={splitDestructive(actions)}
              label={`Actions for ${host}`}
            />
          ) : null}
        </>
      }
      bodyClassName="grid gap-4 p-4"
      footer={
        <div className="flex flex-wrap items-center gap-3">
          <p className="min-w-0 flex-1 text-xs text-muted-foreground">
            {checkDisabledReason ? (
              checkDisabledReason
            ) : lastCheckedAt ? (
              <>
                Last checked <RelativeTime value={lastCheckedAt} />
              </>
            ) : (
              "Not checked yet"
            )}
          </p>
          {isActionable(state) ? (
            <LoadingButton
              size="sm"
              variant={state === "verified" ? "outline" : "default"}
              loading={checking}
              loadingText="Checking"
              disabled={Boolean(checkDisabledReason)}
              onClick={onCheck}
            >
              <RefreshCwIcon aria-hidden />
              {state === "verified" ? "Check again" : "Check verification"}
            </LoadingButton>
          ) : null}
        </div>
      }
      className={className}
    >
      {error ? (
        <Callout
          tone="error"
          title={
            state === "failed"
              ? "Verification failed"
              : "Check reported a problem"
          }
        >
          {error}
        </Callout>
      ) : null}
      {notice ? <Callout tone={notice.tone}>{notice.text}</Callout> : null}
      {steps?.length ? (
        <ReadinessChecklist
          items={stepsToChecklist(steps)}
          summary={false}
          collapseWhenDone={false}
          compact
          title="Setup steps"
        />
      ) : null}
      <DnsRecordsTable
        columns={recordColumns}
        records={records}
        caption={`DNS records for ${host}`}
        emptyText="No records yet"
      />
    </SectionCard>
  );
}
