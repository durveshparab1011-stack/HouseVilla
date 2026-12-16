"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, MapPin, Star } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { SideDrawer, StatusBadge } from "@/components/ui/Primitives";
import { useCrmStore } from "@/store/useCrmStore";
import { scopeByRoleAndBranch } from "@/store/selectors";
import { SiteVisit } from "@/data/types";
import { formatISTDateTime } from "@/lib/formatters";

const VISIT_PIPELINE = [
  "Before visit",
  "Arrival",
  "Completion",
  "Customer feedback",
  "Next step",
];

export default function SiteVisitsPage() {
  const siteVisits = useCrmStore((s) => s.siteVisits);
  const employees = useCrmStore((s) => s.employees);
  const leads = useCrmStore((s) => s.leads);
  const properties = useCrmStore((s) => s.properties);
  const bookings = useCrmStore((s) => s.bookings);
  const branchId = useCrmStore((s) => s.branchId);
  const roleView = useCrmStore((s) => s.roleView);

  const [filterMode, setFilterMode] = useState<"ALL" | "INCOMPLETE" | "UNVERIFIED">("ALL");
  const [selectedVisit, setSelectedVisit] = useState<SiteVisit | null>(null);

  const scopedVisits = useMemo(
    () => scopeByRoleAndBranch(siteVisits, { branchId, dateFilter: "today", roleView }),
    [siteVisits, branchId, roleView]
  );

  const filteredVisits = useMemo(() => {
    if (filterMode === "INCOMPLETE") {
      return scopedVisits.filter((v) => v.incompleteDraft || v.followUpOverdue || v.feedbackStatus === "Pending");
    }
    if (filterMode === "UNVERIFIED") {
      return scopedVisits.filter((v) => v.verification === "Unverified");
    }
    return scopedVisits;
  }, [scopedVisits, filterMode]);

  const fieldAgents = employees.filter((e) => e.role === "site_visit_agent");

  const empName = (id: string) => employees.find((e) => e.id === id)?.name ?? id;
  const leadName = (id: string) => leads.find((l) => l.id === id)?.name ?? id;
  const propTitle = (id: string) => properties.find((p) => p.id === id)?.title ?? id;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Field Execution & Customer Feedback
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
              Site-Visit Monitoring ({filteredVisits.length})
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
            <span>Missing evidence creates a review flag, not an allegation.</span>
          </div>
        </div>

        {/* 5-Stage Visit Pipeline Strip */}
        <div className="hv-card p-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {VISIT_PIPELINE.map((stage, i) => {
              const count =
                i === 0
                  ? scopedVisits.filter((v) => v.status === "planned").length
                  : i === 1
                  ? scopedVisits.filter((v) => Boolean(v.checkInAt)).length
                  : i === 2
                  ? scopedVisits.filter((v) => v.status === "completed").length
                  : i === 3
                  ? scopedVisits.filter((v) => v.feedbackStatus === "Received").length
                  : scopedVisits.filter((v) => Boolean(v.followUpTaskId)).length;
              return (
                <div key={stage} className="hv-card-inner p-3 text-center">
                  <p className="text-[11px] text-[var(--text-secondary)]">{i + 1}. {stage}</p>
                  <p className="font-display text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                    {count}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Agent Quality View (Do not reward visit count alone) */}
        <div className="hv-card p-5 space-y-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Agent Quality View (Visits vs Outcomes & Feedback)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Evaluates visit volume alongside feedback received, revisits/offers, and bookings.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {fieldAgents.map((agent) => {
              const av = scopedVisits.filter((v) => v.agentId === agent.id);
              const completed = av.filter((v) => v.status === "completed");
              const fbReceived = completed.filter((v) => v.feedbackStatus === "Received").length;
              const fbPending = completed.filter((v) => v.feedbackStatus !== "Received").length;
              const agentOffers = bookings.filter((b) => b.branchId === agent.branchId).length;
              const lowFeedbackFlag = completed.length >= 6 && fbPending > fbReceived;

              return (
                <div key={agent.id} className="hv-card-inner p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">{agent.name}</span>
                    {lowFeedbackFlag ? (
                      <StatusBadge label="High visits / Low feedback" tone="warn" />
                    ) : (
                      <StatusBadge label="Balanced quality" tone="ok" />
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                    <div className="p-2 rounded-lg bg-[var(--bg-surface)]">
                      <p className="text-[10px] text-[var(--text-muted)]">Completed</p>
                      <p className="font-semibold text-[var(--text-primary)]">{completed.length}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-[var(--bg-surface)]">
                      <p className="text-[10px] text-[var(--text-muted)]">Feedback Rec.</p>
                      <p className="font-semibold text-[var(--status-ok)]">{fbReceived}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-[var(--bg-surface)]">
                      <p className="text-[10px] text-[var(--text-muted)]">Branch Deals</p>
                      <p className="font-semibold text-[var(--accent-gold)]">{agentOffers}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "INCOMPLETE", "UNVERIFIED"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFilterMode(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                filterMode === m
                  ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--accent-gold)]/45"
                  : "border-[var(--border-strong)] text-[var(--text-secondary)]"
              }`}
            >
              {m === "ALL"
                ? `All Visits (${scopedVisits.length})`
                : m === "INCOMPLETE"
                ? "Incomplete / Feedback Pending"
                : "Unverified Check-ins"}
            </button>
          ))}
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden space-y-2.5">
          {filteredVisits.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedVisit(v)}
              className="w-full text-left hv-card p-3.5 space-y-2 hover:border-[var(--accent-gold)]/45 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-xs text-[var(--text-primary)]">
                  {v.id} · {leadName(v.leadId)}
                </span>
                <StatusBadge
                  label={v.verification}
                  tone={
                    v.verification === "Unverified"
                      ? "crit"
                      : v.verification === "Not Applicable"
                      ? "muted"
                      : "ok"
                  }
                />
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{propTitle(v.propertyId)}</p>
              <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                <span>Agent: {empName(v.agentId)}</span>
                <span>
                  {v.feedbackStatus === "Received" && v.rating !== null
                    ? `★ ${v.rating}/5`
                    : `Feedback: ${v.feedbackStatus}`}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Desktop & Tablet Visits Table */}
        <div tabIndex={0} role="region" aria-label="Site visits table" className="hidden md:block hv-card overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                <th className="py-3 px-4 font-semibold">Visit & Lead</th>
                <th className="py-3 px-4 font-semibold">Property</th>
                <th className="py-3 px-4 font-semibold">Agent & Window</th>
                <th className="py-3 px-4 font-semibold">Verification</th>
                <th className="py-3 px-4 font-semibold">Feedback</th>
                <th className="py-3 px-4 font-semibold">Draft / Next Step</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredVisits.map((v) => (
                <tr
                  key={v.id}
                  onClick={() => setSelectedVisit(v)}
                  className="hover:bg-[var(--bg-hover)] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[var(--text-primary)]">
                      {v.id} · {leadName(v.leadId)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {v.status} · {v.customerConfirmed ? "Confirmed" : "Unconfirmed"}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">{propTitle(v.propertyId)}</td>
                  <td className="py-3 px-4">
                    <div className="text-[var(--text-primary)]">{empName(v.agentId)}</div>
                    <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      {formatISTDateTime(v.plannedAt)}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      label={v.verification}
                      tone={
                        v.verification === "Unverified"
                          ? "crit"
                          : v.verification === "Not Applicable"
                          ? "muted"
                          : "ok"
                      }
                    />
                  </td>
                  <td className="py-3 px-4">
                    {v.feedbackStatus === "Received" && v.rating !== null ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-gold)]">
                        <Star className="w-3.5 h-3.5 fill-current" /> {v.rating}/5
                      </span>
                    ) : (
                      <StatusBadge
                        label={v.feedbackStatus}
                        tone={v.feedbackStatus === "Expired" ? "crit" : "warn"}
                      />
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {v.incompleteDraft ? (
                      <StatusBadge label={`Draft: ${v.missingItems.join(", ")}`} tone="warn" />
                    ) : v.followUpTaskId ? (
                      <span className="inline-flex items-center gap-1 text-[var(--status-ok)]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {v.followUpTaskId}
                      </span>
                    ) : (
                      <StatusBadge label="Missing next step" tone="crit" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visit Detail Drawer */}
      <SideDrawer
        open={Boolean(selectedVisit)}
        onClose={() => setSelectedVisit(null)}
        title={selectedVisit ? `${selectedVisit.id} · ${leadName(selectedVisit.leadId)}` : ""}
        subtitle={selectedVisit ? propTitle(selectedVisit.propertyId) : ""}
      >
        {selectedVisit && (
          <div className="space-y-4 text-xs">
            {selectedVisit.incompleteDraft && (
              <div className="p-3 rounded-xl bg-[var(--status-warn-bg)] border border-[var(--status-warn)]/30 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[var(--status-warn)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Incomplete Draft Saved</p>
                  <p className="text-[var(--text-secondary)]">
                    Missing items: {selectedVisit.missingItems.join(", ")}. Escalates if unresolved.
                  </p>
                </div>
              </div>
            )}

            <div className="hv-card-inner p-4 space-y-2.5">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Assigned Agent</span>
                <span className="font-medium">{empName(selectedVisit.agentId)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Planned Window</span>
                <span className="font-medium tabular-nums">{formatISTDateTime(selectedVisit.plannedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Check-in / Check-out</span>
                <span className="font-medium tabular-nums">
                  {selectedVisit.durationMin ? `${selectedVisit.durationMin} min on site` : "Not checked in"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Verification Method</span>
                <span className="font-medium inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[var(--accent-gold)]" />
                  {selectedVisit.verification}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Customer Feedback</span>
                <span className="font-medium">
                  {selectedVisit.feedbackStatus}
                  {selectedVisit.rating !== null ? ` (${selectedVisit.rating}/5)` : " (never fabricated)"}
                </span>
              </div>
              <div className="pt-2 border-t border-[var(--border-hairline)]">
                <span className="text-[var(--text-muted)]">Outcome / Notes</span>
                <p className="font-medium mt-0.5 text-[var(--text-primary)]">
                  {selectedVisit.outcome ?? "Outcome missing — pending agent completion"}
                </p>
              </div>
            </div>
          </div>
        )}
      </SideDrawer>
    </AppShell>
  );
}
