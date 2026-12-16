"use client";

import React from "react";
import Link from "next/link";
import { SideDrawer, StatusBadge } from "@/components/ui/Primitives";
import { useCrmStore } from "@/store/useCrmStore";
import { getRoleScope } from "@/store/selectors";
import { formatINR, formatISTDateTime, formatPhoneIN } from "@/lib/formatters";
import { ExternalLink, Lock } from "lucide-react";

export type DrilldownPayload =
  | {
      kind: "card";
      title: string;
      subtitle: string;
      drilldownType: "leads" | "calls" | "visits" | "postings" | "bookings" | "staff" | "exceptions";
      recordIds: string[];
    }
  | {
      kind: "record";
      recordType: "Lead" | "Visit" | "Booking" | "Property" | "Campaign" | "Task";
      recordId: string;
      title: string;
    }
  | null;

export function DrilldownDrawer({
  payload,
  onClose,
}: {
  payload: DrilldownPayload;
  onClose: () => void;
}) {
  const leads = useCrmStore((s) => s.leads);
  const events = useCrmStore((s) => s.events);
  const siteVisits = useCrmStore((s) => s.siteVisits);
  const postings = useCrmStore((s) => s.postings);
  const bookings = useCrmStore((s) => s.bookings);
  const employees = useCrmStore((s) => s.employees);
  const exceptions = useCrmStore((s) => s.exceptions);
  const properties = useCrmStore((s) => s.properties);
  const campaigns = useCrmStore((s) => s.campaigns);
  const roleView = useCrmStore((s) => s.roleView);

  const scope = getRoleScope(roleView);
  const empName = (id: string | null | undefined) =>
    employees.find((e) => e.id === id)?.name ?? id ?? "Unassigned";

  if (!payload) return null;

  if (payload.kind === "card") {
    const idSet = new Set(payload.recordIds);
    return (
      <SideDrawer
        open={true}
        onClose={onClose}
        title={`${payload.title} (${payload.recordIds.length})`}
        subtitle={`${payload.subtitle} · Exact reconciled records (${payload.recordIds.length})`}
      >
        <div className="space-y-2.5">
          {payload.drilldownType === "leads" &&
            leads
              .filter((l) => idSet.has(l.id))
              .map((l) => (
                <div key={l.id} className="hv-card-inner p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">
                      {l.name} <span className="text-xs text-[var(--text-muted)]">({l.id})</span>
                    </span>
                    <StatusBadge
                      label={l.stage}
                      tone={l.temperature === "Hot" ? "crit" : "gold"}
                    />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {formatPhoneIN(l.phone, scope.canMaskPhones)} · {l.source} · {l.qualification.area} ({l.qualification.configuration})
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1">
                    <span>Assignee: {empName(l.assignedTo)}</span>
                    <span>Budget: {formatINR(l.qualification.budgetInr)}</span>
                  </div>
                </div>
              ))}

          {payload.drilldownType === "calls" &&
            events
              .filter((e) => idSet.has(e.id))
              .map((e) => {
                const lead = leads.find((l) => l.id === e.leadId);
                return (
                  <div key={e.id} className="hv-card-inner p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-[var(--text-primary)]">
                        {lead?.name ?? e.leadId} · {e.outcome ?? "call"}
                      </span>
                      <StatusBadge
                        label={e.verification}
                        tone={e.verification === "System Verified" ? "ok" : "warn"}
                      />
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      By {empName(e.employeeId)} · {formatISTDateTime(e.timestamp)} · {e.durationSec}s
                    </p>
                  </div>
                );
              })}

          {payload.drilldownType === "visits" &&
            siteVisits
              .filter((v) => idSet.has(v.id))
              .map((v) => {
                const lead = leads.find((l) => l.id === v.leadId);
                const prop = properties.find((p) => p.id === v.propertyId);
                return (
                  <div key={v.id} className="hv-card-inner p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-[var(--text-primary)]">
                        {v.id} · {lead?.name ?? v.leadId}
                      </span>
                      <StatusBadge
                        label={v.verification}
                        tone={v.verification === "Unverified" ? "crit" : v.verification === "Not Applicable" ? "muted" : "ok"}
                      />
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{prop?.title ?? v.propertyId}</p>
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>Agent: {empName(v.agentId)}</span>
                      <span>Feedback: {v.feedbackStatus}</span>
                    </div>
                  </div>
                );
              })}

          {payload.drilldownType === "postings" &&
            postings
              .filter((p) => idSet.has(p.id))
              .map((p) => {
                const prop = properties.find((x) => x.id === p.propertyId);
                return (
                  <div key={p.id} className="hv-card-inner p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-[var(--text-primary)]">
                        {prop?.title ?? p.propertyId} · {p.channel}
                      </span>
                      <StatusBadge
                        label={p.proofStatus}
                        tone={p.proofStatus === "Verified" ? "ok" : p.proofStatus === "Proof Missing" ? "crit" : "warn"}
                      />
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      By {empName(p.employeeId)} · {p.action} · {formatISTDateTime(p.timestamp)}
                    </p>
                  </div>
                );
              })}

          {payload.drilldownType === "bookings" &&
            bookings
              .filter((b) => idSet.has(b.id))
              .map((b) => {
                const lead = leads.find((l) => l.id === b.leadId);
                const prop = properties.find((p) => p.id === b.propertyId);
                return (
                  <div key={b.id} className="hv-card-inner p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-[var(--text-primary)]">
                        {b.id} · {lead?.name ?? b.leadId} ({b.unitNumber})
                      </span>
                      <StatusBadge
                        label={b.stage}
                        tone={b.waitingOnDocs || b.milestoneOverdue ? "crit" : "ok"}
                      />
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {prop?.title ?? b.propertyId} · {formatINR(b.agreedPriceInr)}
                    </p>
                    {b.blockedReason && (
                      <p className="text-[11px] text-[var(--status-crit)]">{b.blockedReason}</p>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>RM: {empName(b.salesAgentId)}</span>
                      {scope.canViewBrokerage ? (
                        <span>Claim: {b.brokerageClaimStatus} ({formatINR(b.brokerageAmountInr)})</span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Brokerage restricted
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

          {payload.drilldownType === "staff" &&
            employees
              .filter((e) => idSet.has(e.id))
              .map((e) => (
                <div key={e.id} className="hv-card-inner p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-xs text-[var(--text-primary)]">
                      {e.name} · {e.roleLabel}
                    </span>
                    <StatusBadge
                      label={e.attendance.status}
                      tone={e.attendance.lunchOverrunMin > 0 || e.attendance.status === "Late" ? "warn" : "ok"}
                    />
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Check-in: {e.attendance.checkIn ? formatISTDateTime(e.attendance.checkIn) : "Not recorded"} · Lunch:{" "}
                    {e.attendance.lunchDurationMin ? `${e.attendance.lunchDurationMin}m` : "Not recorded"}
                  </p>
                </div>
              ))}

          {payload.drilldownType === "exceptions" &&
            exceptions
              .filter((ex) => idSet.has(ex.id))
              .map((ex) => (
                <Link
                  key={ex.id}
                  href={`/exceptions?id=${ex.id}`}
                  className="block hv-card-inner p-3.5 space-y-1 hover:border-[var(--accent-gold)]/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-xs text-[var(--text-primary)]">
                      {ex.id} · {ex.typeLabel}
                    </span>
                    <StatusBadge
                      label={ex.severity}
                      tone={ex.severity === "Critical" ? "crit" : ex.severity === "High" ? "warn" : "info"}
                    />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{ex.recordLabel}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{ex.evidence}</p>
                </Link>
              ))}
        </div>
      </SideDrawer>
    );
  }

  // Single record detail drawer
  const lead = payload.recordType === "Lead" ? leads.find((l) => l.id === payload.recordId) : null;
  const visit = payload.recordType === "Visit" ? siteVisits.find((v) => v.id === payload.recordId) : null;
  const booking = payload.recordType === "Booking" ? bookings.find((b) => b.id === payload.recordId) : null;
  const prop = payload.recordType === "Property" ? properties.find((p) => p.id === payload.recordId) : null;
  const camp = payload.recordType === "Campaign" ? campaigns.find((c) => c.id === payload.recordId) : null;
  const emp = payload.recordType === "Task" ? employees.find((e) => e.id === payload.recordId) : null;

  return (
    <SideDrawer
      open={true}
      onClose={onClose}
      title={payload.title}
      subtitle={`${payload.recordType} Record · ${payload.recordId}`}
    >
      <div className="space-y-4 text-xs">
        {lead && (
          <div className="space-y-3">
            <div className="hv-card-inner p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Phone</span>
                <span className="font-medium tabular-nums">{formatPhoneIN(lead.phone, scope.canMaskPhones)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Source / Stage</span>
                <span className="font-medium">{lead.source} · {lead.stage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Requirement</span>
                <span className="font-medium">{lead.qualification.requirement} {lead.qualification.configuration} in {lead.qualification.area}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Budget</span>
                <span className="font-medium tabular-nums">{formatINR(lead.qualification.budgetInr)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Assignee</span>
                <span className="font-medium">{empName(lead.assignedTo)}</span>
              </div>
            </div>
            <Link
              href={`/telecallers?lead=${lead.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
            >
              Open in Telecaller Evidence View <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {visit && (
          <div className="space-y-3">
            <div className="hv-card-inner p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Status</span>
                <StatusBadge label={visit.status} tone={visit.incompleteDraft ? "warn" : "ok"} />
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Verification</span>
                <span className="font-medium">{visit.verification}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Feedback</span>
                <span className="font-medium">{visit.feedbackStatus} {visit.rating ? `(${visit.rating}/5)` : ""}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Agent</span>
                <span className="font-medium">{empName(visit.agentId)}</span>
              </div>
            </div>
            <Link
              href="/site-visits"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
            >
              Open Site-Visit Monitoring <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {booking && (
          <div className="hv-card-inner p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Agreed Price</span>
              <span className="font-medium tabular-nums">{formatINR(booking.agreedPriceInr)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Stage / Ageing</span>
              <span className="font-medium">{booking.stage} ({booking.daysInStage} days)</span>
            </div>
            {booking.blockedReason && (
              <div className="p-2.5 rounded-lg bg-[var(--status-crit-bg)] text-[var(--status-crit)]">
                {booking.blockedReason}
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Brokerage Claim</span>
              {scope.canViewBrokerage ? (
                <span className="font-medium">{booking.brokerageClaimStatus} · {formatINR(booking.brokerageAmountInr)}</span>
              ) : (
                <span className="text-[var(--text-muted)]">Restricted</span>
              )}
            </div>
          </div>
        )}

        {prop && (
          <div className="space-y-3">
            <div className="hv-card-inner p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Developer / Location</span>
                <span className="font-medium">{prop.developer} · {prop.locality}, {prop.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Price</span>
                <span className="font-medium tabular-nums">{formatINR(prop.priceInr)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Last Price Confirmed</span>
                <span className="font-medium">{prop.priceOutdatedDays} days ago</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Zero-Enquiry Age</span>
                <span className="font-medium">{prop.zeroEnquiryDays} days</span>
              </div>
            </div>
            <Link
              href="/listings"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
            >
              Open Listings & Inventory <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {camp && (
          <div className="hv-card-inner p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Budget vs Spend</span>
              <span className="font-medium tabular-nums">
                {formatINR(camp.budgetInr)} vs {formatINR(camp.spendInr)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Leads / Invalid</span>
              <span className="font-medium tabular-nums">
                {camp.leadsCount} total · {camp.invalidOrUnreachableCount} invalid/unreachable
              </span>
            </div>
            <p className="text-[var(--status-warn)] pt-1">{camp.reason}</p>
          </div>
        )}

        {emp && (
          <div className="space-y-3">
            <div className="hv-card-inner p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Role</span>
                <span className="font-medium">{emp.roleLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Attendance</span>
                <span className="font-medium">{emp.attendance.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Overdue Tasks</span>
                <span className="font-medium">{emp.tasksOverdue}</span>
              </div>
            </div>
            <Link
              href="/scorecards"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)] hover:underline"
            >
              Open Staff Scorecards <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </SideDrawer>
  );
}
