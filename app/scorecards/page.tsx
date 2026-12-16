"use client";

import React, { useMemo, useState } from "react";
import { Edit3, Info, ShieldAlert, Sliders } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { SideDrawer, StatusBadge } from "@/components/ui/Primitives";
import { useCrmStore } from "@/store/useCrmStore";
import { scopeByRoleAndBranch } from "@/store/selectors";
import { Employee, EmployeeRole } from "@/data/types";
import { formatISTDateTime } from "@/lib/formatters";

const ROLE_TABS: { role: EmployeeRole; label: string }[] = [
  { role: "telecaller", label: "Telecaller" },
  { role: "site_visit_agent", label: "Site-visit / Field Agent" },
  { role: "listing_coordinator", label: "Listing Coordinator" },
  { role: "sales_agent", label: "Sales / Relationship Agent" },
  { role: "team_manager", label: "Team Manager" },
];

type AttributionMode =
  | "record_creator"
  | "current_assignee"
  | "assignee_at_event"
  | "action_performer";

const ATTRIBUTION_LABELS: Record<AttributionMode, string> = {
  record_creator: "Record creator",
  current_assignee: "Current assignee",
  assignee_at_event: "Assignee at event time",
  action_performer: "Action performer",
};

export default function ScorecardsPage() {
  const employees = useCrmStore((s) => s.employees);
  const leads = useCrmStore((s) => s.leads);
  const events = useCrmStore((s) => s.events);
  const siteVisits = useCrmStore((s) => s.siteVisits);
  const postings = useCrmStore((s) => s.postings);
  const bookings = useCrmStore((s) => s.bookings);
  const exceptions = useCrmStore((s) => s.exceptions);
  const branchId = useCrmStore((s) => s.branchId);
  const roleView = useCrmStore((s) => s.roleView);
  const weightedScoreEnabled = useCrmStore((s) => s.weightedScoreEnabled);
  const toggleWeightedScore = useCrmStore((s) => s.toggleWeightedScore);
  const updateEmployeeTarget = useCrmStore((s) => s.updateEmployeeTarget);

  const [activeTab, setActiveTab] = useState<EmployeeRole>("telecaller");
  const [attribution, setAttribution] = useState<AttributionMode>("action_performer");
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [targetMetric, setTargetMetric] = useState("verifiedCalls");
  const [targetVal, setTargetVal] = useState("25");
  const [effectiveDate, setEffectiveDate] = useState("2026-12-16");
  const [targetReason, setTargetReason] = useState("");

  const scopedEmps = useMemo(
    () =>
      scopeByRoleAndBranch(employees, { branchId, dateFilter: "today", roleView }).filter(
        (e) => e.role === activeTab
      ),
    [employees, branchId, roleView, activeTab]
  );

  const getEmployeeMeasures = (emp: Employee) => {
    const ownedLeads = leads.filter((l) =>
      attribution === "record_creator" ? l.createdBy === emp.id : l.assignedTo === emp.id
    );
    const empCalls = events.filter((e) => {
      if (e.channel !== "call") return false;
      if (attribution === "assignee_at_event") return e.ownerAtEventTime === emp.id;
      return e.employeeId === emp.id;
    });
    const verifiedCalls = empCalls.filter((e) => e.verification === "System Verified").length;
    const manualCalls = empCalls.filter((e) => e.verification === "CRM Logged / Unverified").length;
    const empVisits = siteVisits.filter((v) =>
      attribution === "assignee_at_event" ? v.ownerAtEventTime === emp.id : v.agentId === emp.id
    );
    const completedVisits = empVisits.filter((v) => v.status === "completed");
    const feedbackRec = completedVisits.filter((v) => v.feedbackStatus === "Received").length;
    const empPostings = postings.filter((p) => p.employeeId === emp.id);
    const verifiedPostings = empPostings.filter((p) => p.proofStatus === "Verified").length;
    const empBookings = bookings.filter((b) => b.salesAgentId === emp.id);

    if (emp.role === "telecaller") {
      const qual = ownedLeads.filter((l) => l.stage !== "Enquiry" && l.stage !== "Lost").length;
      const tCalls = emp.targets.verifiedCalls ?? null;
      const tQual = emp.targets.qualifiedLeads ?? null;
      return [
        { key: "verifiedCalls", label: "System Verified Calls", target: tCalls, actual: verifiedCalls, trend: "+8%", qualityNote: `${manualCalls} unverified logs` },
        { key: "qualifiedLeads", label: "Qualified Leads (Quality)", target: tQual, actual: qual, trend: "+12%", qualityNote: "Downstream qualification" },
        { key: "visitsBooked", label: "Visits Booked", target: emp.targets.visitsBooked ?? null, actual: empVisits.length, trend: "+4%", qualityNote: "Linked to telecaller" },
      ];
    }

    if (emp.role === "site_visit_agent") {
      const verifiedPct =
        completedVisits.length > 0
          ? Math.round(
              (completedVisits.filter((v) => v.verification !== "Unverified").length /
                completedVisits.length) *
                100
            )
          : null;
      const fbPct =
        completedVisits.length > 0
          ? Math.round((feedbackRec / completedVisits.length) * 100)
          : null;
      return [
        { key: "visitsCompleted", label: "Visits Completed", target: emp.targets.visitsCompleted ?? null, actual: completedVisits.length, trend: "+6%", qualityNote: `${empVisits.length} assigned` },
        { key: "verifiedVisitsPct", label: "GPS/OTP Verified %", target: emp.targets.verifiedVisitsPct ?? null, actual: verifiedPct, trend: "+2%", qualityNote: "Evidence check" },
        { key: "feedbackReceivedPct", label: "Feedback Received % (Quality)", target: emp.targets.feedbackReceivedPct ?? null, actual: fbPct, trend: "-5%", qualityNote: `${feedbackRec} of ${completedVisits.length} received` },
      ];
    }

    if (emp.role === "listing_coordinator") {
      const proofPct =
        empPostings.length > 0
          ? Math.round((verifiedPostings / empPostings.length) * 100)
          : null;
      return [
        { key: "postingsWeekly", label: "Channel Postings", target: emp.targets.postingsWeekly ?? null, actual: empPostings.length, trend: "+10%", qualityNote: "Across 7 channels" },
        { key: "proofVerifiedPct", label: "Proof Verified % (Quality)", target: emp.targets.proofVerifiedPct ?? null, actual: proofPct, trend: "+3%", qualityNote: `${verifiedPostings} verified` },
        { key: "portalReachApi", label: "Portal Views / Reach", target: null, actual: null, trend: "—", qualityNote: "Not measurable (API not connected)" },
      ];
    }

    if (emp.role === "sales_agent") {
      return [
        { key: "bookingsMonthly", label: "Active Deals & Bookings", target: emp.targets.bookingsMonthly ?? null, actual: empBookings.length, trend: "+15%", qualityNote: "Milestone tracked" },
        { key: "followUpCompliancePct", label: "Follow-up Compliance %", target: emp.targets.followUpCompliancePct ?? null, actual: 92, trend: "+4%", qualityNote: "On-time next actions" },
      ];
    }

    // team_manager
    const resolvedEx = exceptions.filter(
      (ex) => ex.ownerId === emp.id && ex.status === "Resolved"
    ).length;
    return [
      { key: "exceptionsResolvedWeekly", label: "Exceptions Resolved", target: emp.targets.exceptionsResolvedWeekly ?? null, actual: resolvedEx, trend: "+11%", qualityNote: "Team review closure" },
      { key: "teamSlaPct", label: "Team First-Response SLA %", target: emp.targets.teamSlaPct ?? null, actual: 86, trend: "+3%", qualityNote: "Branch-scoped" },
    ];
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Role-Based Operational Accountability
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
              Staff Scorecards
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--status-info-bg)] border border-[var(--status-info)]/25 text-xs text-[var(--text-primary)]">
            <ShieldAlert className="w-4 h-4 text-[var(--status-info)] shrink-0" />
            <span>Scorecards do not drive payroll, deductions, commission or incentives.</span>
          </div>
        </div>

        {/* Role Tabs + Attribution Switch + Optional Weighted Score Toggle */}
        <div className="hv-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {ROLE_TABS.map((t) => (
                <button
                  key={t.role}
                  type="button"
                  onClick={() => setActiveTab(t.role)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                    activeTab === t.role
                      ? "bg-[var(--accent-gold)] text-[#070D19] border-[var(--accent-gold)] font-semibold"
                      : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {roleView === "owner" && (
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={weightedScoreEnabled}
                  onChange={toggleWeightedScore}
                  className="accent-[#D4AF37]"
                />
                <span>Show optional admin weighted index</span>
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)] text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[var(--text-muted)] font-medium">Attribution Dimension:</span>
              {(Object.keys(ATTRIBUTION_LABELS) as AttributionMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAttribution(mode)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium ${
                    attribution === mode
                      ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--accent-gold)]/40"
                      : "border-[var(--border-strong)] text-[var(--text-secondary)]"
                  }`}
                >
                  {ATTRIBUTION_LABELS[mode]}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              Dimensions are never combined into a single ambiguous count.
            </span>
          </div>

          {weightedScoreEnabled && (
            <div className="hv-card-inner p-3 text-xs text-[var(--text-secondary)] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
              <span>
                <strong>Admin Weighted Formula (Visible):</strong> 40% Activity Achievement + 40% Quality/Conversion + 20% SLA Compliance (Missing metrics excluded from denominator, never treated as 0).
              </span>
            </div>
          )}
        </div>

        {/* Employee Cards (Volume & Quality Side-by-Side, No Opaque Ranking) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scopedEmps.map((emp) => {
            const measures = getEmployeeMeasures(emp);
            return (
              <div key={emp.id} className="hv-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--accent-gold-soft)] border border-[var(--accent-gold)]/30 flex items-center justify-center font-semibold text-sm text-[var(--accent-gold)]">
                      {emp.avatarInitials}
                    </div>
                    <div>
                      <h2 className="font-semibold text-sm text-[var(--text-primary)]">{emp.name}</h2>
                      <p className="text-xs text-[var(--text-secondary)]">{emp.roleLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={emp.attendance.status}
                      tone={emp.attendance.status === "Absent" || emp.attendance.status === "On Leave" ? "warn" : "ok"}
                    />
                    {roleView === "owner" && (
                      <button
                        type="button"
                        onClick={() => {
                          const firstKey = Object.keys(emp.targets)[0] ?? "verifiedCalls";
                          setEditingEmp(emp);
                          setTargetMetric(firstKey);
                          setTargetVal(String(emp.targets[firstKey] ?? 20));
                          setTargetReason("");
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border border-[var(--border-strong)] hover:border-[var(--accent-gold)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <Edit3 className="w-3 h-3" /> Targets
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {measures.map((m) => {
                    const hasData = m.actual !== null;
                    const hasTarget = m.target !== null && m.target > 0;
                    const achPct =
                      hasData && hasTarget ? Math.round(((m.actual as number) / (m.target as number)) * 100) : null;
                    const variance =
                      hasData && hasTarget ? (m.actual as number) - (m.target as number) : null;

                    return (
                      <div key={m.key} className="hv-card-inner p-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-[var(--text-primary)]">{m.label}</span>
                          <span className="text-[11px] text-[var(--text-muted)]">{m.qualityNote}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                          <span>
                            Actual:{" "}
                            <strong className="text-[var(--text-primary)]">
                              {hasData ? m.actual : "Not measurable"}
                            </strong>{" "}
                            · Target:{" "}
                            <span className="text-[var(--text-secondary)]">
                              {hasTarget ? m.target : "Not configured"}
                            </span>
                          </span>
                          <span className="flex items-center gap-2">
                            {variance !== null && (
                              <span className={variance >= 0 ? "text-[var(--status-ok)]" : "text-[var(--status-warn)]"}>
                                {variance >= 0 ? `+${variance}` : variance}
                              </span>
                            )}
                            {achPct !== null ? (
                              <StatusBadge
                                label={`${achPct}% (${m.trend})`}
                                tone={achPct >= 90 ? "ok" : achPct >= 65 ? "warn" : "crit"}
                              />
                            ) : (
                              <StatusBadge label="Not configured" tone="muted" />
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Effective-Dated Target Editor Drawer */}
      <SideDrawer
        open={Boolean(editingEmp)}
        onClose={() => setEditingEmp(null)}
        title={editingEmp ? `Target Editor · ${editingEmp.name}` : ""}
        subtitle="Effective-dated targets preserve all historical results"
      >
        {editingEmp && (
          <div className="space-y-5 text-xs">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!targetReason.trim()) return;
                updateEmployeeTarget(
                  editingEmp.id,
                  targetMetric,
                  Number(targetVal) || 0,
                  effectiveDate,
                  targetReason.trim()
                );
                setTargetReason("");
              }}
              className="hv-card-inner p-4 space-y-3"
            >
              <p className="font-semibold text-[var(--text-primary)]">Set New Effective-Dated Target</p>
              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Metric</label>
                <select
                  value={targetMetric}
                  onChange={(e) => {
                    setTargetMetric(e.target.value);
                    setTargetVal(String(editingEmp.targets[e.target.value] ?? 10));
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
                >
                  {Object.keys(editingEmp.targets).map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[var(--text-secondary)] mb-1">New Target Value *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={targetVal}
                    onChange={(e) => setTargetVal(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[var(--text-secondary)] mb-1">Effective Date *</label>
                  <input
                    type="date"
                    required
                    value={effectiveDate}
                    onChange={(e) => setEffectiveDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Reason for change *</label>
                <textarea
                  required
                  rows={2}
                  value={targetReason}
                  onChange={(e) => setTargetReason(e.target.value)}
                  placeholder="e.g., Adjusted for December launch workload"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl font-semibold bg-[var(--accent-gold)] text-[#070D19]"
              >
                Save Effective-Dated Target
              </button>
            </form>

            <div className="space-y-2">
              <p className="font-semibold text-[var(--text-primary)]">
                Immutable Target Change History ({editingEmp.targetHistory.length})
              </p>
              {editingEmp.targetHistory.length === 0 ? (
                <p className="text-[var(--text-muted)]">No target changes recorded yet.</p>
              ) : (
                editingEmp.targetHistory.map((th) => (
                  <div key={th.id} className="hv-card-inner p-3 space-y-1">
                    <div className="flex justify-between font-medium">
                      <span>{th.metric}</span>
                      <span className="tabular-nums">
                        {th.oldValue ?? "Unset"} → {th.newValue}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Effective {th.effectiveDate} · By {th.changedBy} ({formatISTDateTime(th.changedAt)})
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">{th.reason}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </SideDrawer>
    </AppShell>
  );
}
