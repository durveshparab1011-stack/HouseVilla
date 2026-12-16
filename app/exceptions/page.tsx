"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  Info,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { ModalDialog, SideDrawer, StatusBadge } from "@/components/ui/Primitives";
import { useCrmStore } from "@/store/useCrmStore";
import { scopeByRoleAndBranch } from "@/store/selectors";
import { CrmException, ExceptionSeverity, ExceptionStatus } from "@/data/types";
import { formatISTDateTime } from "@/lib/formatters";

const SEVERITIES: ExceptionSeverity[] = ["Critical", "High", "Medium", "Low"];

export default function ExceptionsPage() {
  const exceptions = useCrmStore((s) => s.exceptions);
  const employees = useCrmStore((s) => s.employees);
  const branchId = useCrmStore((s) => s.branchId);
  const roleView = useCrmStore((s) => s.roleView);
  const transitionException = useCrmStore((s) => s.transitionException);

  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("OPEN_ONLY");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Action modal state
  const [modalMode, setModalMode] = useState<"resolve" | "dismiss" | "assign" | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const [dismissReason, setDismissReason] = useState<"False positive" | "Not applicable">("False positive");
  const [assignEmpId, setAssignEmpId] = useState("EMP-09");

  const scopedExceptions = useMemo(
    () => scopeByRoleAndBranch(exceptions, { branchId, dateFilter: "today", roleView }),
    [exceptions, branchId, roleView]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedExceptions.filter((ex) => {
      if (severityFilter !== "ALL" && ex.severity !== severityFilter) return false;
      if (typeFilter !== "ALL" && ex.type !== typeFilter) return false;
      if (statusFilter === "OPEN_ONLY" && (ex.status === "Resolved" || ex.status === "Dismissed")) {
        return false;
      }
      if (statusFilter !== "ALL" && statusFilter !== "OPEN_ONLY" && ex.status !== statusFilter) {
        return false;
      }
      if (
        q &&
        !ex.id.toLowerCase().includes(q) &&
        !ex.recordLabel.toLowerCase().includes(q) &&
        !ex.typeLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scopedExceptions, severityFilter, typeFilter, statusFilter, search]);

  const selected = scopedExceptions.find((e) => e.id === selectedId) ?? null;
  const empName = (id: string | null) =>
    employees.find((e) => e.id === id)?.name ?? (id ? id : "System / Infra");

  const severityTone = (s: ExceptionSeverity) =>
    s === "Critical" ? "crit" : s === "High" ? "warn" : s === "Medium" ? "info" : "muted";

  const statusTone = (st: ExceptionStatus) =>
    st === "Resolved"
      ? "ok"
      : st === "Dismissed"
      ? "muted"
      : st === "Acknowledged" || st === "In progress"
      ? "info"
      : "warn";

  // Trend chart data
  const byCategoryData = useMemo(() => {
    const map = new Map<string, number>();
    for (const ex of scopedExceptions) {
      map.set(ex.typeLabel, (map.get(ex.typeLabel) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name: name.split(" ").slice(0, 2).join(" "), count }))
      .slice(0, 6);
  }, [scopedExceptions]);

  const bySeverityData = useMemo(() => {
    const colors: Record<ExceptionSeverity, string> = {
      Critical: "#EF4444",
      High: "#F59E0B",
      Medium: "#38BDF8",
      Low: "#94A3B8",
    };
    return SEVERITIES.map((sev) => ({
      name: sev,
      count: scopedExceptions.filter((e) => e.severity === sev).length,
      color: colors[sev],
    }));
  }, [scopedExceptions]);

  const repeatCount = scopedExceptions.filter((e) => e.isRepeat).length;
  const retriedSingleCount = scopedExceptions.filter((e) => e.retryCount > 0 && !e.isRepeat).length;

  const uniqueTypes = Array.from(
    new Map(exceptions.map((e) => [e.type, e.typeLabel])).entries()
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Exception & Escalation Queue · Deterministic Keys
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
              Exceptions & Breaches ({filtered.length})
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
            <span>Alerts prompt review. They do not imply misconduct.</span>
          </div>
        </div>

        {/* Trend Summary Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="hv-card p-4">
            <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">
              By Severity
            </p>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bySeverityData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      background: "#0D1628",
                      border: "1px solid rgba(212,175,55,0.25)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {bySeverityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="hv-card p-4">
            <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">
              Top Exception Categories
            </p>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategoryData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      background: "#0D1628",
                      border: "1px solid rgba(212,175,55,0.25)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="hv-card p-4 flex flex-col justify-between">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Repeat vs System-Retried Events
            </p>
            <div className="grid grid-cols-2 gap-3 my-2">
              <div className="hv-card-inner p-3">
                <p className="text-[11px] text-[var(--text-secondary)]">Repeat Exceptions</p>
                <p className="font-display text-2xl font-semibold text-[var(--status-warn)] tabular-nums mt-0.5">
                  {repeatCount}
                </p>
              </div>
              <div className="hv-card-inner p-3">
                <p className="text-[11px] text-[var(--text-secondary)]">Single Retried Event</p>
                <p className="font-display text-2xl font-semibold text-[var(--status-info)] tabular-nums mt-0.5">
                  {retriedSingleCount}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Avg resolution time: 4h 20m · Deterministic key deduplication active
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="hv-card p-3.5 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] mr-1">
            <Filter className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            <span>Filters:</span>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() => setSeverityFilter("ALL")}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                severityFilter === "ALL"
                  ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--accent-gold)]/40"
                  : "border-[var(--border-strong)] text-[var(--text-secondary)]"
              }`}
            >
              All Severities
            </button>
            {SEVERITIES.map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                  severityFilter === sev
                    ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--accent-gold)]/40"
                    : "border-[var(--border-strong)] text-[var(--text-secondary)]"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by exception type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-8 px-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs"
          >
            <option value="ALL">All 10 Types</option>
            {uniqueTypes.map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by lifecycle status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 px-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs"
          >
            <option value="OPEN_ONLY">Active (Unresolved)</option>
            <option value="ALL">All Lifecycle States</option>
            <option value="Open">Open</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Assigned">Assigned</option>
            <option value="In progress">In progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Dismissed">Dismissed</option>
          </select>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID or record..."
            className="h-8 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs flex-1 min-w-[160px]"
          />
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden space-y-2.5">
          {filtered.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedId(ex.id)}
              className="w-full text-left hv-card p-3.5 space-y-2 hover:border-[var(--accent-gold)]/45 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-xs text-[var(--text-primary)]">
                  {ex.id} · {ex.typeLabel}
                </span>
                <StatusBadge label={ex.severity} tone={severityTone(ex.severity)} />
              </div>
              <p className="text-xs font-medium text-[var(--text-primary)]">{ex.recordLabel}</p>
              <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{ex.evidence}</p>
              <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                <StatusBadge label={ex.status} tone={statusTone(ex.status)} />
                <span className="text-[var(--text-muted)]">Owner: {empName(ex.ownerId)}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Desktop & Tablet Exception Table */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Exception queue table"
          className="hidden md:block hv-card overflow-x-auto"
        >
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                <th className="py-3 px-4 font-semibold">ID & Type</th>
                <th className="py-3 px-4 font-semibold">Severity</th>
                <th className="py-3 px-4 font-semibold">Affected Record</th>
                <th className="py-3 px-4 font-semibold">Owner / Staff</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Escalation / Age</th>
                <th className="py-3 px-4 font-semibold text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filtered.map((ex) => (
                <tr
                  key={ex.id}
                  onClick={() => setSelectedId(ex.id)}
                  className="hover:bg-[var(--bg-hover)] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[var(--text-primary)]">
                      {ex.id} · {ex.typeLabel}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {ex.isRepeat ? "Repeat pattern" : ex.retryCount > 0 ? `Retried (${ex.retryCount}x)` : "Single occurrence"}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge label={ex.severity} tone={severityTone(ex.severity)} />
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[var(--text-primary)]">{ex.recordLabel}</div>
                    <div className="text-[11px] text-[var(--text-secondary)] line-clamp-1">
                      {ex.evidence}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">
                    {empName(ex.ownerId)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge label={ex.status} tone={statusTone(ex.status)} />
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    {ex.escalationCountdownMin !== null ? (
                      <span className="inline-flex items-center gap-1 text-[var(--status-crit)] font-semibold">
                        <Clock className="w-3 h-3" /> Auto-escalates in {ex.escalationCountdownMin}m
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)]">
                        {formatISTDateTime(ex.detectedAt)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(ex.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent-gold)]/50 text-[var(--text-primary)]"
                    >
                      <Eye className="w-3 h-3" /> Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Exception Detail Drawer */}
      <SideDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `${selected.id} · ${selected.typeLabel}` : ""}
        subtitle={selected ? `Deterministic key: ${selected.deterministicKey}` : ""}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={selected.severity} tone={severityTone(selected.severity)} />
              <StatusBadge label={selected.status} tone={statusTone(selected.status)} />
              {selected.escalationCountdownMin !== null && (
                <StatusBadge
                  label={`Auto-escalation in ${selected.escalationCountdownMin}m`}
                  tone="crit"
                />
              )}
            </div>

            <div className="hv-card-inner p-4 space-y-2">
              <div>
                <span className="text-[var(--text-muted)]">Rule Triggered:</span>
                <p className="font-medium text-[var(--text-primary)] mt-0.5">{selected.rule}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Evidence / Source:</span>
                <p className="font-medium text-[var(--text-primary)] mt-0.5">{selected.evidence}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <div>
                  <span className="text-[var(--text-muted)]">Affected Record</span>
                  <p className="font-medium">{selected.recordLabel}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Current Owner</span>
                  <p className="font-medium">{empName(selected.ownerId)}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">First Detected</span>
                  <p className="font-medium">{formatISTDateTime(selected.detectedAt)}</p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Due Time</span>
                  <p className="font-medium">{formatISTDateTime(selected.dueAt)}</p>
                </div>
              </div>
            </div>

            {/* Distinct Lifecycle Actions */}
            {selected.status !== "Resolved" && selected.status !== "Dismissed" && (
              <div className="hv-card-inner p-3.5 space-y-2">
                <p className="font-semibold text-[var(--text-primary)]">
                  Lifecycle Actions (Acknowledge &ne; Resolve)
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.status === "Open" || selected.status === "Detected" ? (
                    <button
                      type="button"
                      onClick={() =>
                        transitionException(selected.id, "Acknowledged", {
                          actor: "Arjun Malhotra (Owner)",
                          note: "Acknowledged for review",
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium bg-[var(--status-info-bg)] text-[var(--status-info)]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Acknowledge
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => {
                      setAssignEmpId(selected.ownerId);
                      setNoteInput("");
                      setModalMode("assign");
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]"
                  >
                    <UserCheck className="w-3.5 h-3.5" /> Assign
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNoteInput("");
                      setModalMode("resolve");
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium bg-[var(--status-ok-bg)] text-[var(--status-ok)]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve (with note)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNoteInput("");
                      setModalMode("dismiss");
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium border border-[var(--border-strong)] text-[var(--text-secondary)]"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Full History Timeline */}
            <div className="space-y-2">
              <p className="font-semibold text-[var(--text-primary)]">
                Audit & Notification History ({selected.history.length})
              </p>
              <div className="space-y-2">
                {selected.history.map((h) => (
                  <div key={h.id} className="hv-card-inner p-3 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--text-primary)]">{h.action}</span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatISTDateTime(h.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">By {h.actor}</p>
                    {h.note && (
                      <p className="text-[11px] text-[var(--text-primary)] pt-0.5">{h.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </SideDrawer>

      {/* Resolve / Dismiss / Assign Modal */}
      <ModalDialog
        open={Boolean(modalMode && selected)}
        onClose={() => setModalMode(null)}
        title={
          modalMode === "resolve"
            ? "Resolve Exception"
            : modalMode === "dismiss"
            ? "Dismiss Exception"
            : "Assign Exception Owner"
        }
        subtitle={selected?.id}
      >
        {selected && modalMode && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (modalMode === "resolve") {
                if (!noteInput.trim()) return;
                transitionException(selected.id, "Resolved", {
                  actor: "Arjun Malhotra (Owner)",
                  note: noteInput.trim(),
                });
              } else if (modalMode === "dismiss") {
                if (!noteInput.trim()) return;
                transitionException(selected.id, "Dismissed", {
                  actor: "Arjun Malhotra (Owner)",
                  dismissReason,
                  note: `${dismissReason}: ${noteInput.trim()}`,
                });
              } else {
                transitionException(selected.id, "Assigned", {
                  actor: "Arjun Malhotra (Owner)",
                  assigneeId: assignEmpId,
                  note: noteInput.trim() || `Assigned to ${empName(assignEmpId)}`,
                });
              }
              setModalMode(null);
            }}
            className="space-y-3 text-xs"
          >
            {modalMode === "assign" && (
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Assign to *
                </label>
                <select
                  value={assignEmpId}
                  onChange={(e) => setAssignEmpId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.roleLabel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {modalMode === "dismiss" && (
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Dismissal Classification *
                </label>
                <select
                  value={dismissReason}
                  onChange={(e) =>
                    setDismissReason(e.target.value as "False positive" | "Not applicable")
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
                >
                  <option value="False positive">False positive</option>
                  <option value="Not applicable">Not applicable</option>
                </select>
              </div>
            )}

            <div>
              <label className="block font-medium text-[var(--text-secondary)] mb-1">
                {modalMode === "assign" ? "Assignment note" : "Resolution / Dismissal note (required) *"}
              </label>
              <textarea
                required={modalMode !== "assign"}
                rows={3}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Document evidence or reason for audit history..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-3 py-1.5 rounded-xl border border-[var(--border-strong)] text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl font-semibold bg-[var(--accent-gold)] text-[#070D19]"
              >
                Confirm
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </AppShell>
  );
}
