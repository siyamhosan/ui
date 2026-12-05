"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";

import type { RemoveConfirmCopy } from "@/registry/bases/radix/components/membership-editor-logic";

import { Callout } from "@/registry/bases/radix/components/callout";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import {
  type DnsRecord,
  DnsRecordsTable,
} from "@/registry/bases/radix/components/dns-records-table";
import {
  addReady,
  capitalize,
  type HostnameAction,
  hostnameError,
  hostnameRemoveCopy,
  normalizeHostname,
  type PreCheckResult,
  resolveAccess,
  summarizeHostnames,
} from "@/registry/bases/radix/components/hostname-manager-logic";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { isActionable } from "@/registry/bases/radix/components/verification-logic";
import {
  VerificationStatusPanel,
  type VerifyState,
} from "@/registry/bases/radix/components/verification-status-panel";
import {
  ViewState,
  type ViewStateProps,
} from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type ManagedHostname = {
  id: string;
  host: string;
  state: VerifyState;
  records: readonly DnsRecord[];
  lastCheckedAt?: string | null;
  /** Last problem reported for this host; shown whatever the state. */
  error?: string;
  notice?: { tone: "warning" | "info"; text: string };
};

export type HostnamePreCheck = {
  valid: boolean;
  /** Records the host needs, shown while checking passes or fails. */
  records: readonly DnsRecord[];
  message?: string;
};

export function HostnameManager({
  hostnames,
  loading,
  error,
  onRetry,
  onAdd,
  onVerify,
  onRemove,
  onPreCheck,
  can,
  reasons,
  disabledReason,
  removeLabel: removeLabelProp,
  removeConfirm,
  emptyState,
  onDirtyChange,
  placeholder = "www.example.com",
  noun = { one: "hostname", many: "hostnames" },
  className,
}: {
  hostnames: readonly ManagedHostname[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onAdd: (host: string) => Promise<void>;
  onVerify: (id: string) => Promise<void>;
  // Callers may resolve with nothing or with a message.
  onRemove: (id: string) => Promise<string | void>;
  /** DNS check that must pass before Add is enabled; receives the normalised host. */
  onPreCheck?: (host: string) => Promise<HostnamePreCheck>;
  /** Per-action permission; everything is allowed by default. */
  can?: Partial<Record<HostnameAction, boolean>>;
  /** Why an action in `can` is refused, shown beside it. */
  reasons?: Partial<Record<HostnameAction, string>>;
  /** Blocks adding and removing with one reason; prefer `can`. */
  disabledReason?: string;
  /** Verb phrase for the row action and dialog button, e.g. "Disable hostname". */
  removeLabel?: string;
  /** Words for the remove dialog; strings or functions of the hostname. */
  removeConfirm?: RemoveConfirmCopy<{ host: string }>;
  /** Replaces the empty-state copy. */
  emptyState?: Partial<NonNullable<ViewStateProps["emptyState"]>>;
  /** True while a host is typed but not added. */
  onDirtyChange?: (dirty: boolean) => void;
  placeholder?: string;
  /** What is managed, in lower case: labels, button and messages use it. */
  noun?: { one: string; many: string };
  className?: string;
}) {
  const [draft, setDraft] = useState("");
  const [touched, setTouched] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string>();
  const [checking, setChecking] = useState<ReadonlySet<string>>(new Set());
  const [removing, setRemoving] = useState<ManagedHostname | null>(null);
  const [checkError, setCheckError] = useState<{
    id: string;
    message: string;
  } | null>(null);

  const [preChecking, setPreChecking] = useState(false);
  const [preCheck, setPreCheck] = useState<
    (PreCheckResult & HostnamePreCheck) | null
  >(null);
  const removeLabel = removeLabelProp ?? `Remove ${noun.one}`;
  const access = resolveAccess(can, reasons, disabledReason);
  const gated = Boolean(onPreCheck);
  const dirty = draft.trim() !== "";
  const dirtyRef = useRef(onDirtyChange);
  useEffect(() => {
    dirtyRef.current = onDirtyChange;
  });
  useEffect(() => {
    dirtyRef.current?.(dirty);
  }, [dirty]);

  const invalid = hostnameError(
    draft,
    hostnames.map((h) => h.host),
    noun.one,
  );
  const summary = summarizeHostnames(hostnames, noun.many);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (invalid || adding || !access.add.allowed) return;
    if (!addReady(draft, preCheck, gated)) return;
    setAdding(true);
    setAddError(undefined);
    try {
      await onAdd(normalizeHostname(draft));
      setDraft("");
      setPreCheck(null);
      setTouched(false);
    } catch (error_) {
      setAddError(
        error_ instanceof Error
          ? error_.message
          : `Could not add the ${noun.one}`,
      );
    } finally {
      setAdding(false);
    }
  }

  async function runPreCheck() {
    setTouched(true);
    if (invalid || !onPreCheck || preChecking || !access.add.allowed) return;
    const host = normalizeHostname(draft);
    setPreChecking(true);
    setAddError(undefined);
    try {
      const r = await onPreCheck(host);
      setPreCheck({ ...r, host });
    } catch (error_) {
      setPreCheck({
        host,
        valid: false,
        records: [],
        message: error_ instanceof Error ? error_.message : "DNS check failed",
      });
    } finally {
      setPreChecking(false);
    }
  }

  async function verify(id: string) {
    setChecking((c) => new Set(c).add(id));
    setCheckError((e) => (e?.id === id ? null : e));
    try {
      await onVerify(id);
    } catch (error_) {
      setCheckError({
        id,
        message: error_ instanceof Error ? error_.message : "Check failed",
      });
    } finally {
      setChecking((c) => {
        const next = new Set(c);
        next.delete(id);
        return next;
      });
    }
  }

  return (
    <section
      data-slot="hostname-manager"
      aria-label={capitalize(noun.many)}
      className={cn("grid min-w-0 gap-4", className)}
    >
      <form onSubmit={submit} className="grid gap-3" noValidate>
        <div className="flex flex-wrap items-start gap-2">
          <TextField
            id="hostname-manager-host"
            label={capitalize(noun.one)}
            hideLabel
            placeholder={placeholder}
            mono
            value={draft}
            onChange={(v) => {
              setDraft(v);
              setAddError(undefined);
            }}
            onBlur={() => draft && setTouched(true)}
            disabled={!access.add.allowed || adding}
            error={addError ?? (touched ? (invalid ?? undefined) : undefined)}
            description={
              access.add.reason ??
              (gated && !addReady(draft, preCheck, gated)
                ? "Check DNS first, then add."
                : undefined)
            }
            className="min-w-56 flex-1"
          />
          {gated ? (
            <LoadingButton
              type="button"
              variant="outline"
              loading={preChecking}
              loadingText="Checking"
              reason={
                !access.add.allowed
                  ? access.add.reason
                  : dirty
                    ? undefined
                    : {
                        field: capitalize(noun.one),
                        message: `Type the ${noun.one} to check first.`,
                        focusId: "hostname-manager-host",
                      }
              }
              onClick={() => void runPreCheck()}
            >
              Check DNS
            </LoadingButton>
          ) : null}
          <LoadingButton
            type="submit"
            loading={adding}
            loadingText="Adding"
            reason={
              !access.add.allowed
                ? (access.add.reason ?? "You can’t add here.")
                : !dirty
                  ? {
                      field: capitalize(noun.one),
                      message: `Type the ${noun.one} to add.`,
                      focusId: "hostname-manager-host",
                    }
                  : addReady(draft, preCheck, gated)
                    ? undefined
                    : {
                        field: capitalize(noun.one),
                        message: "Check DNS first, then add.",
                      }
            }
          >
            <PlusIcon aria-hidden />
            Add {noun.one}
          </LoadingButton>
        </div>
        {preCheck && preCheck.host === normalizeHostname(draft) ? (
          <div aria-live="polite" className="grid gap-2">
            <Callout tone={preCheck.valid ? "success" : "error"}>
              {preCheck.message ??
                (preCheck.valid
                  ? `DNS looks right. You can add the ${noun.one}.`
                  : "DNS is not set up yet.")}
            </Callout>
            {preCheck.records.length > 0 ? (
              <DnsRecordsTable
                records={preCheck.records}
                columns="none"
                caption={`DNS records for ${preCheck.host}`}
              />
            ) : null}
          </div>
        ) : null}
      </form>
      <ViewState
        label={noun.many}
        count={hostnames.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton="cards"
        skeletonRows={1}
        emptyState={{
          title: `No ${noun.many} yet`,
          description: `Add a ${noun.one}, then create the DNS records shown here.`,
          ...emptyState,
        }}
      >
        <div className="grid gap-3">
          <p
            aria-live="polite"
            className="text-xs text-muted-foreground tabular-nums"
          >
            {summary.text}
          </p>
          {hostnames.map((h) => (
            <div key={h.id} className="grid gap-1.5">
              <VerificationStatusPanel
                host={h.host}
                state={h.state}
                records={h.records}
                notice={h.notice}
                error={h.error}
                lastCheckedAt={h.lastCheckedAt}
                checking={checking.has(h.id)}
                onCheck={() => void verify(h.id)}
                checkDisabledReason={
                  access.verify.allowed ? undefined : access.verify.reason
                }
                recordColumns="status"
                actions={
                  isActionable(h.state)
                    ? [
                        {
                          id: "remove",
                          label: removeLabel,
                          icon: Trash2Icon,
                          destructive: true,
                          disabledReason: access.remove.allowed
                            ? undefined
                            : (access.remove.reason ?? "Not allowed"),
                          onSelect: () => setRemoving(h),
                        },
                      ]
                    : undefined
                }
              />
              {checkError?.id === h.id ? (
                <p role="alert" className="text-xs text-destructive">
                  {checkError.message}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </ViewState>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
        destructive
        {...hostnameRemoveCopy(removing, removeLabel, removeConfirm, noun.one)}
        onConfirm={async () => {
          if (removing)
            return (
              (await onRemove(removing.id)) ?? `${removing.host} was removed.`
            );
        }}
      />
    </section>
  );
}
