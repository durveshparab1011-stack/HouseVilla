import {
  ActionListCategoryConfig,
  ActionListItem,
  BookingDeal,
  Campaign,
  CallWhatsAppEvent,
  CrmException,
  DateFilterKey,
  Employee,
  Lead,
  PipelineStage,
  PostingEntry,
  Property,
  RoleView,
  SiteVisit,
  SystemHealthItem,
} from "@/data/types";
import { ANCHOR_NOW_MS } from "@/data/org";

export interface FilterContext {
  branchId: string; // "ALL" | "BR-MUM" | "BR-NM" | "BR-PUN"
  dateFilter: DateFilterKey;
  customStart?: string;
  customEnd?: string;
  roleView: RoleView;
}

export function isWithinDateFilter(iso: string, ctx: FilterContext): boolean {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return false;

  const anchor = new Date(ANCHOR_NOW_MS);
  const startOfToday = new Date(anchor);
  startOfToday.setHours(0, 0, 0, 0);

  if (ctx.dateFilter === "today") {
    return ts >= startOfToday.getTime() - 24 * 3600_000; // include today's active window
  }
  if (ctx.dateFilter === "yesterday") {
    const startY = startOfToday.getTime() - 24 * 3600_000;
    return ts >= startY && ts < startOfToday.getTime();
  }
  if (ctx.dateFilter === "this_week") {
    return ts >= startOfToday.getTime() - 7 * 24 * 3600_000;
  }
  if (ctx.dateFilter === "this_month") {
    return ts >= startOfToday.getTime() - 30 * 24 * 3600_000;
  }
  if (ctx.dateFilter === "custom" && ctx.customStart && ctx.customEnd) {
    const s = new Date(ctx.customStart).getTime();
    const e = new Date(ctx.customEnd).getTime() + 86_400_000;
    return ts >= s && ts <= e;
  }
  return true;
}

export function getRoleScope(roleView: RoleView): {
  canViewBrokerage: boolean;
  canMaskPhones: boolean;
  forcedBranchId?: string;
  forcedEmployeeId?: string;
  roleLabel: string;
} {
  if (roleView === "owner") {
    return {
      canViewBrokerage: true,
      canMaskPhones: false,
      roleLabel: "Owner (Arjun Malhotra)",
    };
  }
  if (roleView === "branch_manager") {
    return {
      canViewBrokerage: false,
      canMaskPhones: false,
      forcedBranchId: "BR-MUM",
      roleLabel: "Branch Manager (Nikhil Kapoor — Mumbai W)",
    };
  }
  return {
    canViewBrokerage: false,
    canMaskPhones: true,
    forcedBranchId: "BR-MUM",
    forcedEmployeeId: "EMP-01",
    roleLabel: "Telecaller (Rohan Deshmukh)",
  };
}

export function scopeByRoleAndBranch<T extends { branchId: string; assignedTo?: string; employeeId?: string | null; agentId?: string; salesAgentId?: string }>(
  items: T[],
  ctx: FilterContext
): T[] {
  const scope = getRoleScope(ctx.roleView);
  const effectiveBranch = scope.forcedBranchId ?? (ctx.branchId === "ALL" ? null : ctx.branchId);
  return items.filter((item) => {
    if (effectiveBranch && item.branchId !== effectiveBranch) return false;
    if (scope.forcedEmployeeId) {
      const owner =
        item.assignedTo ?? item.employeeId ?? item.agentId ?? item.salesAgentId ?? null;
      if (owner && owner !== scope.forcedEmployeeId) return false;
    }
    return true;
  });
}

export function selectScopedLeads(leads: Lead[], ctx: FilterContext): Lead[] {
  return scopeByRoleAndBranch(leads, ctx);
}

export function selectActionListByCategory(params: {
  categories: ActionListCategoryConfig[];
  leads: Lead[];
  siteVisits: SiteVisit[];
  bookings: BookingDeal[];
  properties: Property[];
  campaigns: Campaign[];
  employees: Employee[];
  doneActionIds: Record<string, boolean>;
  snoozedActions: Record<string, { until: string; reason: string }>;
  ctx: FilterContext;
}): Record<number, ActionListItem[]> {
  const {
    categories,
    leads,
    siteVisits,
    bookings,
    properties,
    campaigns,
    employees,
    doneActionIds,
    snoozedActions,
    ctx,
  } = params;

  const scopedLeads = selectScopedLeads(leads, ctx);
  const scopedVisits = scopeByRoleAndBranch(siteVisits, ctx);
  const scopedBookings = scopeByRoleAndBranch(bookings, ctx);
  const scopedProps = scopeByRoleAndBranch(properties, ctx);
  const scopedCampaigns = scopeByRoleAndBranch(campaigns, ctx);
  const scopedEmps = scopeByRoleAndBranch(employees, ctx);

  const result: Record<number, ActionListItem[]> = {};
  for (const c of categories) {
    result[c.id] = [];
  }

  const pushItem = (item: ActionListItem) => {
    if (doneActionIds[item.id] || snoozedActions[item.id]) return;
    result[item.categoryId]?.push(item);
  };

  // 1. New leads not contacted (beyond first-response target)
  for (const l of scopedLeads) {
    if (!l.firstQualifyingActionAt && l.stage !== "Lost") {
      const elapsedMin = Math.max(
        1,
        Math.round((ANCHOR_NOW_MS - new Date(l.createdAt).getTime()) / 60_000)
      );
      if (elapsedMin > l.slaTargetMin) {
        pushItem({
          id: `ACT-1-${l.id}`,
          categoryId: 1,
          recordType: "Lead",
          recordId: l.id,
          recordName: `${l.name} (${l.id})`,
          reason: `Uncontacted ${elapsedMin}m vs ${l.slaTargetMin}m SLA (${l.source})`,
          daysLate: Math.max(0, Math.floor(elapsedMin / 1440)),
          responsibleEmployeeId: l.assignedTo,
          branchId: l.branchId,
          severity: elapsedMin > 60 ? "Critical" : "High",
        });
      }
    }
  }

  // 2. Overdue follow-ups
  for (const l of scopedLeads) {
    if (
      l.nextFollowUpAt &&
      new Date(l.nextFollowUpAt).getTime() < ANCHOR_NOW_MS &&
      l.stage !== "Booking" &&
      l.stage !== "Brokerage received" &&
      l.stage !== "Lost"
    ) {
      const daysLate = Math.max(
        1,
        Math.ceil((ANCHOR_NOW_MS - new Date(l.nextFollowUpAt).getTime()) / 86_400_000)
      );
      pushItem({
        id: `ACT-2-${l.id}`,
        categoryId: 2,
        recordType: "Lead",
        recordId: l.id,
        recordName: `${l.name} (${l.id})`,
        reason: `Follow-up overdue (${l.qualification.area} · ${l.qualification.configuration})`,
        daysLate,
        responsibleEmployeeId: l.assignedTo,
        branchId: l.branchId,
        severity: daysLate >= 3 ? "High" : "Medium",
      });
    }
  }

  // 3. Site visits today
  const startOfToday = new Date(ANCHOR_NOW_MS);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = startOfToday.getTime() + 86_400_000;
  for (const v of scopedVisits) {
    const pTime = new Date(v.plannedAt).getTime();
    if (pTime >= startOfToday.getTime() && pTime < endOfToday && v.status === "planned") {
      const lead = leads.find((x) => x.id === v.leadId);
      const prop = properties.find((x) => x.id === v.propertyId);
      pushItem({
        id: `ACT-3-${v.id}`,
        categoryId: 3,
        recordType: "Visit",
        recordId: v.id,
        recordName: `${lead?.name ?? v.leadId} → ${prop?.title ?? v.propertyId}`,
        reason: `Scheduled today (${v.customerConfirmed ? "Customer confirmed" : "Confirmation pending"})`,
        daysLate: 0,
        responsibleEmployeeId: v.agentId,
        branchId: v.branchId,
        severity: v.customerConfirmed ? "Low" : "Medium",
      });
    }
  }

  // 4. Visits completed, not followed up
  for (const v of scopedVisits) {
    if (v.status === "completed" && (v.incompleteDraft || v.followUpOverdue || !v.followUpTaskId)) {
      const lead = leads.find((x) => x.id === v.leadId);
      pushItem({
        id: `ACT-4-${v.id}`,
        categoryId: 4,
        recordType: "Visit",
        recordId: v.id,
        recordName: `${v.id} · ${lead?.name ?? v.leadId}`,
        reason: v.incompleteDraft
          ? `Incomplete draft: ${v.missingItems.join(", ")}`
          : "Completed visit missing next-step follow-up",
        daysLate: 1,
        responsibleEmployeeId: v.agentId,
        branchId: v.branchId,
        severity: "High",
      });
    }
  }

  // 5. Bookings waiting
  for (const b of scopedBookings) {
    if (b.milestoneOverdue || b.waitingOnDocs || b.blockedReason) {
      const lead = leads.find((x) => x.id === b.leadId);
      pushItem({
        id: `ACT-5-${b.id}`,
        categoryId: 5,
        recordType: "Booking",
        recordId: b.id,
        recordName: `${b.id} · ${lead?.name ?? b.leadId} (${b.unitNumber})`,
        reason: b.blockedReason ?? "Milestone overdue",
        daysLate: b.daysInStage,
        responsibleEmployeeId: b.salesAgentId,
        branchId: b.branchId,
        severity: b.waitingOnDocs ? "Critical" : "High",
      });
    }
  }

  // 6. Brokerage claims ready or overdue (permission-gated)
  if (getRoleScope(ctx.roleView).canViewBrokerage) {
    for (const b of scopedBookings) {
      if (b.brokerageClaimStatus === "Ready to claim" || b.brokerageClaimStatus === "Overdue") {
        const prop = properties.find((x) => x.id === b.propertyId);
        pushItem({
          id: `ACT-6-${b.id}`,
          categoryId: 6,
          recordType: "Booking",
          recordId: b.id,
          recordName: `${b.id} · ${prop?.developer ?? "Developer"}`,
          reason:
            b.brokerageClaimStatus === "Overdue"
              ? "Brokerage payment past expected date"
              : "Brokerage claim ready to submit with proof pack",
          daysLate: b.brokerageClaimStatus === "Overdue" ? 5 : 1,
          responsibleEmployeeId: b.salesAgentId,
          branchId: b.branchId,
          severity: b.brokerageClaimStatus === "Overdue" ? "Critical" : "Medium",
        });
      }
    }
  }

  // 7. Outdated price or availability
  const priceThreshold =
    categories.find((c) => c.id === 7)?.thresholdDays ?? 14;
  for (const p of scopedProps) {
    if (p.priceOutdatedDays >= priceThreshold) {
      pushItem({
        id: `ACT-7-${p.id}`,
        categoryId: 7,
        recordType: "Property",
        recordId: p.id,
        recordName: `${p.title} (${p.id})`,
        reason: `Price/availability last confirmed ${p.priceOutdatedDays} days ago`,
        daysLate: p.priceOutdatedDays - priceThreshold,
        responsibleEmployeeId: p.assignedTo,
        branchId: p.branchId,
        severity: "Medium",
      });
    }
  }

  // 8. Expiring developer registrations & owner listing permissions
  const expiryThreshold =
    categories.find((c) => c.id === 8)?.thresholdDays ?? 7;
  for (const p of scopedProps) {
    const regDays = p.developerRegExpiry
      ? Math.ceil((new Date(p.developerRegExpiry).getTime() - ANCHOR_NOW_MS) / 86_400_000)
      : null;
    const permDays = p.listingPermissionExpiry
      ? Math.ceil((new Date(p.listingPermissionExpiry).getTime() - ANCHOR_NOW_MS) / 86_400_000)
      : null;
    if ((regDays !== null && regDays <= expiryThreshold) || (permDays !== null && permDays <= expiryThreshold)) {
      const minDays = Math.min(regDays ?? 99, permDays ?? 99);
      pushItem({
        id: `ACT-8-${p.id}`,
        categoryId: 8,
        recordType: "Property",
        recordId: p.id,
        recordName: `${p.title} (${p.id})`,
        reason:
          regDays !== null && regDays <= expiryThreshold
            ? `Developer registration expires in ${regDays} days`
            : `Owner listing mandate expires in ${permDays} days`,
        daysLate: minDays <= 0 ? Math.abs(minDays) : 0,
        responsibleEmployeeId: p.assignedTo,
        branchId: p.branchId,
        severity: minDays <= 3 ? "High" : "Medium",
      });
    }
  }

  // 9. Campaigns over budget or poor quality
  for (const c of scopedCampaigns) {
    if (c.spendInr > c.budgetInr || c.poorQualityFlag) {
      pushItem({
        id: `ACT-9-${c.id}`,
        categoryId: 9,
        recordType: "Campaign",
        recordId: c.id,
        recordName: `${c.name} (${c.channel})`,
        reason: c.reason,
        daysLate: 2,
        responsibleEmployeeId: "EMP-09",
        branchId: c.branchId,
        severity: "High",
      });
    }
  }

  // 10. Long-overdue tasks
  const taskThreshold =
    categories.find((c) => c.id === 10)?.thresholdDays ?? 3;
  for (const emp of scopedEmps) {
    if (emp.tasksOverdue >= taskThreshold || emp.handoverPending) {
      pushItem({
        id: `ACT-10-${emp.id}`,
        categoryId: 10,
        recordType: "Task",
        recordId: emp.id,
        recordName: `${emp.name} (${emp.roleLabel})`,
        reason: emp.handoverPending
          ? "Leave/absence handover checklist pending acknowledgement"
          : `${emp.tasksOverdue} tasks overdue beyond ${taskThreshold}d threshold`,
        daysLate: Math.max(1, emp.tasksOverdue),
        responsibleEmployeeId: emp.id,
        branchId: emp.branchId,
        severity: emp.handoverPending ? "High" : "Medium",
      });
    }
  }

  return result;
}

export interface DashboardCardSummary {
  id: string;
  title: string;
  primaryCount: number;
  primaryLabel: string;
  trendPct: number;
  trendUpIsGood: boolean;
  sparkline: number[];
  breakdown: { label: string; value: number | string; tone?: "ok" | "warn" | "crit" | "muted" }[];
  drilldownType: "leads" | "calls" | "visits" | "postings" | "bookings" | "staff" | "exceptions";
  recordIds: string[];
}

export function selectDashboardCards(params: {
  leads: Lead[];
  events: CallWhatsAppEvent[];
  siteVisits: SiteVisit[];
  postings: PostingEntry[];
  bookings: BookingDeal[];
  employees: Employee[];
  exceptions: CrmException[];
  systemHealth: SystemHealthItem[];
  properties: Property[];
  ctx: FilterContext;
}): DashboardCardSummary[] {
  const {
    leads,
    events,
    siteVisits,
    postings,
    bookings,
    employees,
    exceptions,
    systemHealth,
    properties,
    ctx,
  } = params;

  const scopedLeads = selectScopedLeads(leads, ctx);
  const periodLeads = scopedLeads.filter((l) => isWithinDateFilter(l.createdAt, ctx));
  const uncontactedLeads = periodLeads.filter((l) => !l.firstQualifyingActionAt);
  const slaBreaches = periodLeads.filter((l) => {
    if (l.firstQualifyingActionAt) {
      const diffMin =
        (new Date(l.firstQualifyingActionAt).getTime() - new Date(l.createdAt).getTime()) /
        60_000;
      return diffMin > l.slaTargetMin;
    }
    return (ANCHOR_NOW_MS - new Date(l.createdAt).getTime()) / 60_000 > l.slaTargetMin;
  });

  const overdueFollowUps = scopedLeads.filter(
    (l) =>
      l.nextFollowUpAt &&
      new Date(l.nextFollowUpAt).getTime() < ANCHOR_NOW_MS &&
      l.stage !== "Booking" &&
      l.stage !== "Lost"
  );
  const noNextFollowUp = scopedLeads.filter(
    (l) =>
      !l.nextFollowUpAt &&
      l.stage !== "Booking" &&
      l.stage !== "Brokerage received" &&
      l.stage !== "Lost"
  );
  const hotLeads = scopedLeads.filter((l) => l.temperature === "Hot");

  const scopedLeadIds = new Set(scopedLeads.map((l) => l.id));
  const scopedEvents = events.filter((e) => scopedLeadIds.has(e.leadId));
  const callEvents = scopedEvents.filter((e) => e.channel === "call");
  const verifiedCalls = callEvents.filter((e) => e.verification === "System Verified");
  const manualCalls = callEvents.filter((e) => e.verification === "CRM Logged / Unverified");
  const waEvents = scopedEvents.filter((e) => e.channel === "whatsapp");

  const scopedVisits = scopeByRoleAndBranch(siteVisits, ctx);
  const completedVisits = scopedVisits.filter((v) => v.status === "completed");
  const verifiedVisits = completedVisits.filter(
    (v) => v.verification === "GPS + OTP" || v.verification === "GPS + Photo"
  );
  const feedbackPendingVisits = completedVisits.filter((v) => v.feedbackStatus === "Pending");

  const scopedProps = scopeByRoleAndBranch(properties, ctx);
  const scopedPropIds = new Set(scopedProps.map((p) => p.id));
  const scopedPostings = postings.filter((p) => scopedPropIds.has(p.propertyId));
  const missingProofPostings = scopedPostings.filter((p) => p.proofStatus === "Proof Missing");
  const zeroEnquiryProps = scopedProps.filter(
    (p) => p.zeroEnquiryDays >= 30 && !p.zeroEnquirySnoozedUntil
  );

  const scopedBookings = scopeByRoleAndBranch(bookings, ctx);
  const waitingBookings = scopedBookings.filter(
    (b) => b.milestoneOverdue || b.waitingOnDocs || b.blockedReason
  );

  const scopedEmps = scopeByRoleAndBranch(employees, ctx);
  const presentOrField = scopedEmps.filter(
    (e) => e.attendance.status === "Present" || e.attendance.status === "Field Work" || e.attendance.status === "Late"
  );
  const lunchOverruns = scopedEmps.filter((e) => e.attendance.lunchOverrunMin > 0);

  const scopedExceptions = scopeByRoleAndBranch(exceptions, ctx);
  const openExceptions = scopedExceptions.filter(
    (ex) => ex.status !== "Resolved" && ex.status !== "Dismissed"
  );
  const criticalOpen = openExceptions.filter((ex) => ex.severity === "Critical");
  const failedSystems = systemHealth.filter((s) => s.status === "Failed");

  return [
    {
      id: "card-intake",
      title: "Lead Intake & Response",
      primaryCount: periodLeads.length,
      primaryLabel: "New leads in period",
      trendPct: 14,
      trendUpIsGood: true,
      sparkline: [11, 14, 13, 18, 16, 21, periodLeads.length],
      breakdown: [
        { label: "Uncontacted", value: uncontactedLeads.length, tone: uncontactedLeads.length > 0 ? "crit" : "ok" },
        { label: "SLA Breaches", value: slaBreaches.length, tone: slaBreaches.length > 0 ? "warn" : "ok" },
        { label: "Avg First Resp", value: "14 min", tone: "ok" },
      ],
      drilldownType: "leads",
      recordIds: periodLeads.map((l) => l.id),
    },
    {
      id: "card-followup",
      title: "Follow-up Control",
      primaryCount: overdueFollowUps.length,
      primaryLabel: "Overdue follow-ups",
      trendPct: -8,
      trendUpIsGood: false,
      sparkline: [19, 17, 16, 15, 14, 15, overdueFollowUps.length],
      breakdown: [
        { label: "No Next Follow-up", value: noNextFollowUp.length, tone: noNextFollowUp.length > 0 ? "warn" : "ok" },
        { label: "Hot Leads", value: hotLeads.length, tone: "ok" },
        { label: "Open Escalations", value: scopedLeads.filter((l) => l.escalationOpen).length, tone: "crit" },
      ],
      drilldownType: "leads",
      recordIds: overdueFollowUps.map((l) => l.id),
    },
    {
      id: "card-telecaller",
      title: "Telecaller Performance",
      primaryCount: verifiedCalls.length,
      primaryLabel: "Provider-verified calls",
      trendPct: 6,
      trendUpIsGood: true,
      sparkline: [22, 24, 21, 27, 25, 29, verifiedCalls.length],
      breakdown: [
        { label: "Manual / Unverified", value: manualCalls.length, tone: manualCalls.length > 10 ? "warn" : "muted" },
        { label: "WA Delivered/Read", value: waEvents.filter((w) => w.whatsappStatus === "delivered" || w.whatsappStatus === "read").length, tone: "ok" },
        { label: "WA Failed", value: waEvents.filter((w) => w.whatsappStatus === "failed").length, tone: "crit" },
      ],
      drilldownType: "calls",
      recordIds: verifiedCalls.map((c) => c.id),
    },
    {
      id: "card-visits",
      title: "Site-Visit Operations",
      primaryCount: scopedVisits.length,
      primaryLabel: "Total tracked visits",
      trendPct: 11,
      trendUpIsGood: true,
      sparkline: [28, 31, 30, 34, 36, 38, scopedVisits.length],
      breakdown: [
        { label: "Verified (GPS/OTP)", value: verifiedVisits.length, tone: "ok" },
        { label: "Feedback Pending", value: feedbackPendingVisits.length, tone: feedbackPendingVisits.length > 5 ? "warn" : "muted" },
        { label: "No-Show / Cancelled", value: scopedVisits.filter((v) => v.status === "no_show" || v.status === "cancelled").length, tone: "crit" },
      ],
      drilldownType: "visits",
      recordIds: scopedVisits.map((v) => v.id),
    },
    {
      id: "card-publishing",
      title: "Property Publishing",
      primaryCount: scopedPostings.length,
      primaryLabel: "Channel postings",
      trendPct: 9,
      trendUpIsGood: true,
      sparkline: [42, 46, 49, 51, 54, 57, scopedPostings.length],
      breakdown: [
        { label: "Proof Missing", value: missingProofPostings.length, tone: missingProofPostings.length > 0 ? "warn" : "ok" },
        { label: "Zero-Enquiry (30d)", value: zeroEnquiryProps.length, tone: zeroEnquiryProps.length > 0 ? "crit" : "ok" },
        { label: "Portal Reach API", value: "Not connected", tone: "muted" },
      ],
      drilldownType: "postings",
      recordIds: scopedPostings.map((p) => p.id),
    },
    {
      id: "card-bookings",
      title: "Sales & Bookings",
      primaryCount: scopedBookings.length,
      primaryLabel: "Active deals & bookings",
      trendPct: 18,
      trendUpIsGood: true,
      sparkline: [9, 10, 11, 12, 13, 14, scopedBookings.length],
      breakdown: [
        { label: "Waiting on Docs/Blocked", value: waitingBookings.length, tone: waitingBookings.length > 0 ? "crit" : "ok" },
        { label: "In Negotiation", value: scopedBookings.filter((b) => b.stage === "Negotiation").length, tone: "ok" },
        { label: "Registered", value: scopedBookings.filter((b) => b.stage === "Registered").length, tone: "ok" },
      ],
      drilldownType: "bookings",
      recordIds: scopedBookings.map((b) => b.id),
    },
    {
      id: "card-staff",
      title: "Staff Operations",
      primaryCount: presentOrField.length,
      primaryLabel: "Active / Checked-in today",
      trendPct: 0,
      trendUpIsGood: true,
      sparkline: [11, 11, 10, 12, 11, 10, presentOrField.length],
      breakdown: [
        { label: "Absent / On Leave", value: scopedEmps.length - presentOrField.length, tone: "warn" },
        { label: "Lunch Overruns", value: lunchOverruns.length, tone: lunchOverruns.length > 0 ? "warn" : "ok" },
        { label: "Pending Handovers", value: scopedEmps.filter((e) => e.handoverPending).length, tone: "crit" },
      ],
      drilldownType: "staff",
      recordIds: presentOrField.map((e) => e.id),
    },
    {
      id: "card-health",
      title: "System & Exception Health",
      primaryCount: openExceptions.length,
      primaryLabel: "Open exceptions",
      trendPct: -12,
      trendUpIsGood: false,
      sparkline: [32, 30, 28, 27, 26, 25, openExceptions.length],
      breakdown: [
        { label: "Critical Unresolved", value: criticalOpen.length, tone: criticalOpen.length > 0 ? "crit" : "ok" },
        { label: "Failed Jobs/Backups", value: failedSystems.length, tone: failedSystems.length > 0 ? "crit" : "ok" },
        { label: "Oldest Open", value: openExceptions.length > 0 ? "6 days" : "None", tone: "warn" },
      ],
      drilldownType: "exceptions",
      recordIds: openExceptions.map((ex) => ex.id),
    },
  ];
}

export const PIPELINE_STAGES: PipelineStage[] = [
  "Enquiry",
  "Qualified",
  "Visit",
  "Offer",
  "Negotiation",
  "Booking",
  "Brokerage received",
];
