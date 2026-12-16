"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Info, PhoneCall, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { StatusBadge } from "@/components/ui/Primitives";
import { useCrmStore } from "@/store/useCrmStore";
import { getRoleScope, scopeByRoleAndBranch } from "@/store/selectors";
import { formatINR, formatISTDateTime, formatPhoneIN } from "@/lib/formatters";

export default function TelecallerEvidencePage() {
  const employees = useCrmStore((s) => s.employees);
  const leads = useCrmStore((s) => s.leads);
  const events = useCrmStore((s) => s.events);
  const branchId = useCrmStore((s) => s.branchId);
  const roleView = useCrmStore((s) => s.roleView);

  const [expandedEmpId, setExpandedEmpId] = useState<string | null>("EMP-01");

  const scope = getRoleScope(roleView);
  const telecallers = useMemo(
    () =>
      scopeByRoleAndBranch(employees, { branchId, dateFilter: "today", roleView }).filter(
        (e) => e.role === "telecaller"
      ),
    [employees, branchId, roleView]
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Contact Evidence · Provider-Verified vs Manual Logs
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
              Telecaller Evidence View
            </h1>
          </div>

          <div className="hv-card-inner px-4 py-2.5 text-xs text-[var(--text-secondary)] max-w-xl flex items-start gap-2">
            <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[var(--text-primary)]">&ldquo;Contacted&rdquo; Definition:</strong>{" "}
              Opening a lead, internal notes, task creation, and status-only changes do <strong>NOT</strong> count. A queued or failed WhatsApp does <strong>NOT</strong> count.
            </span>
          </div>
        </div>

        {/* Telecaller Evidence Table with Row Expansion */}
        <div className="space-y-3">
          {telecallers.map((tc) => {
            const tcLeads = leads.filter((l) => l.assignedTo === tc.id);
            const tcEvents = events.filter((e) => e.employeeId === tc.id);
            const calls = tcEvents.filter((e) => e.channel === "call");
            const verifiedCalls = calls.filter((c) => c.verification === "System Verified");
            const manualCalls = calls.filter((c) => c.verification === "CRM Logged / Unverified");
            const waEvents = tcEvents.filter((e) => e.channel === "whatsapp");
            const waSentOrRead = waEvents.filter(
              (w) => w.whatsappStatus === "sent" || w.whatsappStatus === "delivered" || w.whatsappStatus === "read"
            );
            const waFailed = waEvents.filter((w) => w.whatsappStatus === "failed");
            const qualified = tcLeads.filter((l) => l.stage !== "Enquiry" && l.stage !== "Lost").length;
            const noNextFollowUp = tcLeads.filter((l) => !l.nextFollowUpAt && l.stage !== "Lost").length;
            const hasManualSpike = manualCalls.length > verifiedCalls.length * 2 && manualCalls.length >= 10;
            const isExpanded = expandedEmpId === tc.id;

            // Contact-quality breakdown
            const connected = calls.filter((c) => c.outcome === "connected").length;
            const noAnswer = calls.filter((c) => c.outcome === "no_answer").length;
            const busy = calls.filter((c) => c.outcome === "busy").length;
            const invalid = calls.filter((c) => c.outcome === "invalid_number").length;
            const callback = calls.filter((c) => c.outcome === "callback_requested").length;

            return (
              <div key={tc.id} className="hv-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedEmpId(isExpanded ? null : tc.id)}
                  className="w-full p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-left hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                    )}
                    <div className="w-9 h-9 rounded-xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] font-semibold text-xs flex items-center justify-center shrink-0">
                      {tc.avatarInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[var(--text-primary)]">{tc.name}</span>
                        {hasManualSpike && (
                          <StatusBadge
                            label="Review prompt: manual-contact spike vs verified calls"
                            tone="warn"
                          />
                        )}
                        {noNextFollowUp > 0 && (
                          <StatusBadge label={`${noNextFollowUp} missing next follow-up`} tone="crit" />
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {tcLeads.length} assigned leads · {qualified} qualified · {waSentOrRead.length} WA sent/read ({waFailed.length} failed)
                      </p>
                    </div>
                  </div>

                  {/* Verified vs Unverified Side-by-Side */}
                  <div className="grid grid-cols-3 gap-3 shrink-0 text-xs tabular-nums">
                    <div className="hv-card-inner px-3 py-2 text-center">
                      <p className="text-[10px] text-[var(--status-ok)] font-semibold uppercase">System Verified</p>
                      <p className="font-display text-xl font-semibold text-[var(--status-ok)]">{verifiedCalls.length}</p>
                    </div>
                    <div className="hv-card-inner px-3 py-2 text-center">
                      <p className="text-[10px] text-[var(--status-warn)] font-semibold uppercase">Manual / Unverified</p>
                      <p className="font-display text-xl font-semibold text-[var(--status-warn)]">{manualCalls.length}</p>
                    </div>
                    <div className="hv-card-inner px-3 py-2 text-center">
                      <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase">Total Attempts</p>
                      <p className="font-display text-xl font-semibold text-[var(--text-primary)]">{calls.length}</p>
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-[var(--border-hairline)] p-4 sm:p-5 space-y-5 bg-[var(--bg-canvas)]/40">
                    {/* Contact-Quality Breakdown */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5 mr-1">
                        <PhoneCall className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                        Contact Quality:
                      </span>
                      <StatusBadge label={`Connected: ${connected}`} tone="ok" />
                      <StatusBadge label={`Callback Requested: ${callback}`} tone="info" />
                      <StatusBadge label={`No Answer: ${noAnswer}`} tone="muted" />
                      <StatusBadge label={`Busy: ${busy}`} tone="muted" />
                      <StatusBadge label={`Invalid Number: ${invalid}`} tone="crit" />
                    </div>

                    {hasManualSpike && (
                      <div className="p-3 rounded-xl bg-[var(--status-warn-bg)] border border-[var(--status-warn)]/30 text-xs text-[var(--text-primary)] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-[var(--status-warn)] shrink-0 mt-0.5" />
                        <span>
                          <strong>Review Prompt:</strong> {manualCalls.length} manually logged calls vs {verifiedCalls.length} provider-verified calls. Manual entries are never counted as confirmed connected calls — review telephony bridge usage with {tc.name}.
                        </span>
                      </div>
                    )}

                    {/* Assigned Lead Workload + First Response */}
                    <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                            <th className="py-2.5 px-3 font-semibold">Lead & Source</th>
                            <th className="py-2.5 px-3 font-semibold">First Response (SLA 15m)</th>
                            <th className="py-2.5 px-3 font-semibold">Qualification</th>
                            <th className="py-2.5 px-3 font-semibold">Stage & Next Follow-up</th>
                            <th className="py-2.5 px-3 font-semibold">Latest Call Verification</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-hairline)]">
                          {tcLeads.slice(0, 8).map((l) => {
                            const latestCall = calls.find((c) => c.leadId === l.id);
                            const elapsedMin = l.firstQualifyingActionAt
                              ? Math.round(
                                  (new Date(l.firstQualifyingActionAt).getTime() -
                                    new Date(l.createdAt).getTime()) /
                                    60_000
                                )
                              : null;
                            const metSla = elapsedMin !== null && elapsedMin <= l.slaTargetMin;

                            return (
                              <tr key={l.id} className="hover:bg-[var(--bg-hover)]">
                                <td className="py-2.5 px-3">
                                  <div className="font-semibold text-[var(--text-primary)]">
                                    {l.name} <span className="text-[var(--text-muted)]">({l.id})</span>
                                  </div>
                                  <div className="text-[11px] text-[var(--text-secondary)]">
                                    {formatPhoneIN(l.phone, scope.canMaskPhones)} · {l.source}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 tabular-nums">
                                  {elapsedMin !== null ? (
                                    <StatusBadge
                                      label={`${elapsedMin}m · ${metSla ? "Met" : "Breached"}`}
                                      tone={metSla ? "ok" : "crit"}
                                    />
                                  ) : (
                                    <StatusBadge label="Uncontacted (Breached)" tone="crit" />
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-[var(--text-secondary)]">
                                  {l.qualification.configuration} · {l.qualification.area} ·{" "}
                                  {formatINR(l.qualification.budgetInr)} ({l.qualification.timeline})
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="font-medium text-[var(--text-primary)]">{l.stage}</div>
                                  <div className="text-[11px] text-[var(--text-muted)]">
                                    {l.nextFollowUpAt ? formatISTDateTime(l.nextFollowUpAt) : "Missing follow-up"}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3">
                                  {latestCall ? (
                                    <StatusBadge
                                      label={latestCall.verification}
                                      tone={
                                        latestCall.verification === "System Verified"
                                          ? "ok"
                                          : latestCall.verification === "CRM Logged / Unverified"
                                          ? "warn"
                                          : "muted"
                                      }
                                    />
                                  ) : (
                                    <StatusBadge label="No call logged" tone="muted" />
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
