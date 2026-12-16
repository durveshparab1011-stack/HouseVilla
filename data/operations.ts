import {
  BookingDeal,
  CrmException,
  PostingChannel,
  PostingEntry,
  ReportDelivery,
  SiteVisit,
  SystemHealthItem,
} from "./types";
import { daysAgo, daysFromNow, hoursAgo, minsAgo } from "./org";
import { LEADS } from "./leads";
import { PROPERTIES } from "./properties";

// 40 Site Visits — including Vikram Nair (EMP-05) with high visits but low feedback/incomplete drafts
export const SITE_VISITS: SiteVisit[] = Array.from({ length: 40 }, (_, i) => {
  const id = `SV-${3001 + i}`;
  const lead = LEADS[(i * 2) % LEADS.length];
  const prop = PROPERTIES[i % PROPERTIES.length];
  const branchId = prop.branchId;

  // Give EMP-05 (Vikram Nair) 14 visits with 9 pending feedback / incomplete outcomes
  const agentId =
    i < 14
      ? "EMP-05"
      : branchId === "BR-MUM"
      ? "EMP-06"
      : branchId === "BR-PUN"
      ? "EMP-07"
      : "EMP-05";

  const isToday = i < 10;
  const plannedAt = isToday
    ? daysFromNow(0, 10 + (i % 7))
    : daysAgo(1 + (i % 8), 11 + (i % 5));

  const status: SiteVisit["status"] =
    i < 4
      ? "planned"
      : i === 4
      ? "rescheduled"
      : i === 5
      ? "cancelled"
      : i === 6
      ? "no_show"
      : "completed";

  const isCompleted = status === "completed";
  const isVikramLowFeedback = agentId === "EMP-05" && isCompleted && i < 12;

  const verification: SiteVisit["verification"] = !isCompleted
    ? "Not Applicable"
    : i % 7 === 0
    ? "Unverified"
    : i % 2 === 0
    ? "GPS + OTP"
    : "GPS + Photo";

  const feedbackStatus: SiteVisit["feedbackStatus"] = !isCompleted
    ? "Pending"
    : isVikramLowFeedback
    ? i % 3 === 0
      ? "Expired"
      : "Pending"
    : i % 5 === 0
    ? "Pending"
    : "Received";

  const rating =
    feedbackStatus === "Received" ? (i === 18 ? 2 : i % 2 === 0 ? 5 : 4) : null;

  const incompleteDraft = isVikramLowFeedback && i % 2 === 0;
  const missingItems = incompleteDraft
    ? ["Visit outcome", "Next-step task"]
    : verification === "Unverified"
    ? ["GPS / Photo check-in"]
    : [];

  return {
    id,
    leadId: lead.id,
    propertyId: prop.id,
    agentId,
    ownerAtEventTime: agentId,
    branchId,
    plannedAt,
    actualArrivalAt: isCompleted ? plannedAt : null,
    checkInAt: isCompleted ? plannedAt : null,
    checkOutAt: isCompleted
      ? new Date(new Date(plannedAt).getTime() + 45 * 60_000).toISOString()
      : null,
    durationMin: isCompleted ? 42 + (i % 25) : null,
    customerConfirmed: status !== "no_show" && i % 6 !== 0,
    status,
    verification,
    outcome: incompleteDraft
      ? null
      : isCompleted
      ? i % 3 === 0
        ? "Shortlisted — requested floor plan & cost sheet"
        : "Liked project — family revisit planned"
      : status === "no_show"
      ? "Customer did not arrive within 30 min window"
      : null,
    feedbackStatus,
    rating,
    followUpTaskId: incompleteDraft ? null : `TSK-${500 + i}`,
    followUpOverdue: isCompleted && (incompleteDraft || i % 8 === 0),
    incompleteDraft,
    missingItems,
  };
});

// 15 Bookings & Deals — including DL-2041 stuck waiting on documents
export const BOOKINGS: BookingDeal[] = Array.from({ length: 15 }, (_, i) => {
  const id = `DL-${2041 + i}`;
  const lead = LEADS[(i * 4 + 3) % LEADS.length];
  const prop = PROPERTIES[i % PROPERTIES.length];
  const isStuckDocs = i === 0; // DL-2041 demo story!
  const isOverdueMilestone = i === 1 || i === 4;
  const isClaimReady = i === 2 || i === 5;
  const isClaimOverdue = i === 3;

  return {
    id,
    leadId: lead.id,
    propertyId: prop.id,
    unitNumber: prop.units[0]?.unitNumber ?? `${10 + i}02`,
    salesAgentId: prop.branchId === "BR-PUN" ? "EMP-12" : "EMP-11",
    branchId: prop.branchId,
    agreedPriceInr: prop.priceInr,
    stage:
      i < 3
        ? "Booking"
        : i < 6
        ? "Agreement"
        : i < 9
        ? "Negotiation"
        : i < 12
        ? "Offer"
        : "Registered",
    daysInStage: isStuckDocs ? 11 : 2 + (i % 9),
    milestoneOverdue: isStuckDocs || isOverdueMilestone,
    waitingOnDocs: isStuckDocs,
    blockedReason: isStuckDocs
      ? "Waiting on developer NOC & signed allotment letter (6 days overdue)"
      : isOverdueMilestone
      ? "Loan sanction letter pending from buyer bank"
      : null,
    overdueDocName: isStuckDocs ? "Developer NOC + Allotment Letter" : null,
    brokerageClaimStatus: isClaimOverdue
      ? "Overdue"
      : isClaimReady
      ? "Ready to claim"
      : i >= 12
      ? "Received"
      : i >= 9
      ? "Submitted"
      : "Not yet due",
    brokerageAmountInr: Math.round(prop.priceInr * 0.02),
    expectedPaymentDate: isClaimOverdue
      ? daysAgo(5)
      : isClaimReady
      ? daysFromNow(10)
      : daysFromNow(25),
    createdAt: daysAgo(4 + i * 2),
  };
});

// 30 Exceptions across all 10 types and 4 severities
const EXCEPTION_BLUEPRINTS: Array<{
  type: CrmException["type"];
  typeLabel: string;
  severity: CrmException["severity"];
  status: CrmException["status"];
  recordType: CrmException["recordType"];
  recordId: string;
  recordLabel: string;
  employeeId: string | null;
  branchId: string;
  rule: string;
  evidence: string;
  isRepeat?: boolean;
  retryCount?: number;
}> = [
  {
    type: "lead_response_breach",
    typeLabel: "Lead response breach",
    severity: "Critical",
    status: "Open",
    recordType: "Lead",
    recordId: "LD-1001",
    recordLabel: "Aarav Sharma (Powai 3 BHK)",
    employeeId: "EMP-01",
    branchId: "BR-MUM",
    rule: "First-response SLA > 15 min without qualifying call or sent WhatsApp",
    evidence: "Received 47 min ago via Meta ad; 0 verified calls, 0 sent WhatsApp",
  },
  {
    type: "manual_contact_spike",
    typeLabel: "Manual contact spike",
    severity: "High",
    status: "Open",
    recordType: "Employee",
    recordId: "EMP-01",
    recordLabel: "Rohan Deshmukh (Mumbai West)",
    employeeId: "EMP-01",
    branchId: "BR-MUM",
    rule: "Manual/unverified call logs > 3x provider-verified calls in 24h",
    evidence: "18 CRM Logged / Unverified entries vs 4 System Verified calls (review prompt)",
    isRepeat: true,
  },
  {
    type: "integration_report_failure",
    typeLabel: "Integration / report failure",
    severity: "Critical",
    status: "Open",
    recordType: "System",
    recordId: "SYS-BACKUP-01",
    recordLabel: "Nightly Encrypted DB Backup",
    employeeId: null,
    branchId: "BR-MUM",
    rule: "Scheduled backup job failed or missed execution window",
    evidence: "Object storage bucket quota 94% — snapshot verification failed at 02:15 AM IST",
    retryCount: 2,
  },
  {
    type: "visit_report_incomplete",
    typeLabel: "Visit report incomplete",
    severity: "High",
    status: "Open",
    recordType: "Visit",
    recordId: "SV-3007",
    recordLabel: "Mahavir Residency Visit — Vikram Nair",
    employeeId: "EMP-05",
    branchId: "BR-NM",
    rule: "Completed visit missing outcome, feedback request, or next-step task > 4h",
    evidence: "Checked out 6h ago; saved as incomplete draft (missing Visit outcome & Next-step)",
  },
  {
    type: "listing_stale_zero_enquiry",
    typeLabel: "Listing stale or zero enquiry",
    severity: "Medium",
    status: "Open",
    recordType: "Property",
    recordId: "PR-109",
    recordLabel: "Emerald Heights — Wakad 2 BHK",
    employeeId: "EMP-08",
    branchId: "BR-PUN",
    rule: "Zero enquiries recorded for >= 30 days after activation",
    evidence: "0 enquiries in 30 days; last price confirmation 19 days ago",
  },
  {
    type: "follow_up_overdue",
    typeLabel: "Lead follow-up overdue",
    severity: "High",
    status: "Acknowledged",
    recordType: "Lead",
    recordId: "LD-1006",
    recordLabel: "Ananya Deshpande (Andheri W)",
    employeeId: "EMP-02",
    branchId: "BR-MUM",
    rule: "Scheduled follow-up date passed > 24h without activity",
    evidence: "Follow-up due yesterday 04:00 PM IST; no call/WhatsApp logged",
  },
  {
    type: "visit_verification_issue",
    typeLabel: "Visit verification issue",
    severity: "Medium",
    status: "Assigned",
    recordType: "Visit",
    recordId: "SV-3008",
    recordLabel: "Palm Bay Suites — Vashi",
    employeeId: "EMP-05",
    branchId: "BR-NM",
    rule: "Site-visit check-in outside 250m geofence or missing in-app photo",
    evidence: "Device GPS accuracy 410m; customer OTP not confirmed on site",
  },
  {
    type: "posting_proof_missing",
    typeLabel: "Posting proof missing",
    severity: "Medium",
    status: "Open",
    recordType: "Property",
    recordId: "PR-102",
    recordLabel: "Sovereign Sky — 99acres Listing",
    employeeId: "EMP-08",
    branchId: "BR-MUM",
    rule: "Portal posting marked Posted without live URL or screenshot proof",
    evidence: "Marked Staff Reported 2 days ago; URL/screenshot field empty",
  },
  {
    type: "data_integrity_pattern",
    typeLabel: "Data integrity pattern",
    severity: "High",
    status: "In progress",
    recordType: "Booking",
    recordId: "DL-2041",
    recordLabel: "Crestline Aurelia Unit A-101",
    employeeId: "EMP-11",
    branchId: "BR-MUM",
    rule: "Booking waiting on mandatory documents > 5 days",
    evidence: "Developer NOC + Allotment Letter overdue by 6 days; stage blocked",
  },
  {
    type: "customer_experience_issue",
    typeLabel: "Customer experience issue",
    severity: "Critical",
    status: "Open",
    recordType: "Visit",
    recordId: "SV-3019",
    recordLabel: "Low 2-Star Feedback — Baner Visit",
    employeeId: "EMP-07",
    branchId: "BR-PUN",
    rule: "Customer feedback rating <= 2 stars triggers immediate manager review",
    evidence: "Customer rated 2/5: 'Agent arrived 35 min late and floor plan was outdated'",
  },
];

export const EXCEPTIONS: CrmException[] = Array.from({ length: 30 }, (_, i) => {
  const bp = EXCEPTION_BLUEPRINTS[i % EXCEPTION_BLUEPRINTS.length];
  const id = `EX-${4001 + i}`;
  const isResolved = i >= 24;
  const isDismissed = i === 28 || i === 29;
  const status: CrmException["status"] = isDismissed
    ? "Dismissed"
    : isResolved
    ? "Resolved"
    : bp.status;
  const severity: CrmException["severity"] =
    i < 10
      ? bp.severity
      : i % 4 === 0
      ? "Critical"
      : i % 3 === 0
      ? "High"
      : i % 2 === 0
      ? "Medium"
      : "Low";

  const detectedAt = i < 12 ? hoursAgo(1 + i * 0.8) : daysAgo(1 + (i % 6), 10);
  const dueAt = i < 12 ? daysFromNow(0, 18) : daysAgo(0, 14);

  return {
    id,
    deterministicKey: `${bp.type}:${bp.recordId}:${i < 10 ? "primary" : i}`,
    type: bp.type,
    typeLabel: bp.typeLabel,
    severity,
    status,
    recordType: bp.recordType,
    recordId: bp.recordId,
    recordLabel: i < 10 ? bp.recordLabel : `${bp.recordLabel} (#${i + 1})`,
    employeeId: bp.employeeId,
    branchId: bp.branchId,
    rule: bp.rule,
    evidence: bp.evidence,
    detectedAt,
    dueAt,
    escalationCountdownMin:
      severity === "Critical" && status !== "Resolved" && status !== "Dismissed"
        ? 18 + (i % 40)
        : null,
    ownerId: bp.branchId === "BR-MUM" ? "EMP-09" : "EMP-10",
    isRepeat: Boolean(bp.isRepeat) || i % 9 === 0,
    retryCount: bp.retryCount ?? 0,
    resolutionNote: isResolved
      ? "Verified with team member and updated source record."
      : null,
    dismissReason: isDismissed ? "Not applicable" : null,
    history: [
      {
        id: `EH-${i}-1`,
        timestamp: detectedAt,
        actor: "System Rule Engine",
        action: "Detected & opened",
        note: bp.rule,
      },
      {
        id: `EH-${i}-2`,
        timestamp: minsAgo(35 - (i % 20)),
        actor: "Notification Engine",
        action: "Alert dispatched (In-app + Push)",
        note: `Sent to ${bp.branchId === "BR-MUM" ? "Nikhil Kapoor" : "Priya Menon"}`,
      },
      ...(status === "Resolved"
        ? [
            {
              id: `EH-${i}-3`,
              timestamp: hoursAgo(2),
              actor: "Nikhil Kapoor",
              action: "Resolved",
              note: "Verified with team member and updated source record.",
            },
          ]
        : []),
    ],
  };
});

// 60 Posting Register Entries across 7 channels
const CHANNELS: PostingChannel[] = [
  "Homevilla Houzez",
  "99acres",
  "Magicbricks",
  "Instagram",
  "Facebook",
  "YouTube",
  "WhatsApp Business",
];

export const POSTING_ENTRIES: PostingEntry[] = Array.from({ length: 60 }, (_, i) => {
  const prop = PROPERTIES[i % PROPERTIES.length];
  const channel = CHANNELS[i % CHANNELS.length];
  const proofMissing = i % 8 === 0;
  const isVerified = !proofMissing && (channel === "Homevilla Houzez" || i % 3 === 0);
  const proofStatus: PostingEntry["proofStatus"] = proofMissing
    ? "Proof Missing"
    : isVerified
    ? "Verified"
    : "Staff Reported";

  const approvalStatus: PostingEntry["approvalStatus"] =
    i % 15 === 0
      ? "Failed"
      : i % 12 === 0
      ? "Expired"
      : i % 7 === 0
      ? "Pending"
      : "Approved";

  return {
    id: `PST-${7001 + i}`,
    propertyId: prop.id,
    channel,
    employeeId: i % 5 === 0 ? "EMP-11" : "EMP-08",
    action: i % 6 === 0 ? "Updated" : i % 19 === 0 ? "Removed" : "Posted",
    timestamp: i < 16 ? hoursAgo(1 + i * 0.5) : daysAgo(1 + (i % 10), 14),
    liveUrl: proofMissing
      ? null
      : `https://homevillarealty.in/listings/${prop.id.toLowerCase()}`,
    proofStatus,
    approvalStatus,
    staleVerification: i % 9 === 0,
    enquiriesCount: prop.zeroEnquiryDays >= 30 ? 0 : 1 + (i % 7),
    visitsCount: prop.zeroEnquiryDays >= 30 ? 0 : i % 4,
    bookingsCount: prop.zeroEnquiryDays >= 30 ? 0 : i % 9 === 0 ? 1 : 0,
  };
});

// 10 Recent Report Deliveries
export const REPORT_DELIVERIES: ReportDelivery[] = Array.from({ length: 10 }, (_, i) => {
  const dayOffset = i + 1;
  const scheduledAt = daysAgo(dayOffset, 19); // 7:30 PM IST approx
  const isRetried = i === 2;
  const isFailed = i === 6;
  return {
    id: `RPT-${9001 + i}`,
    reportName: "7:30 PM Daily Owner Control Report",
    scheduledAt,
    attemptedAt: scheduledAt,
    deliveredAt: isFailed ? null : scheduledAt,
    status: isFailed ? "Failed" : isRetried ? "Retried" : "Delivered",
    retryCount: isRetried ? 1 : isFailed ? 3 : 0,
    failureReason: isFailed
      ? "SMTP relay timeout after 3 retries — fallback in-app summary dispatched"
      : isRetried
      ? "Initial SMTP handshake reset; succeeded on retry #1 (+45s)"
      : null,
    recipientsCount: 3,
  };
});

// 8 System Health Items
export const SYSTEM_HEALTH_ITEMS: SystemHealthItem[] = [
  {
    id: "SH-01",
    name: "7:30 PM Daily Report Scheduler",
    category: "Scheduler",
    status: "Healthy",
    lastSuccessAt: daysAgo(1, 19),
    nextRunAt: daysFromNow(0, 19),
    lastFailureReason: null,
    queueDepth: 0,
  },
  {
    id: "SH-02",
    name: "Lead Capture (Houzez / Meta / Portals)",
    category: "Ingestion",
    status: "Healthy",
    lastSuccessAt: minsAgo(4),
    nextRunAt: null,
    lastFailureReason: null,
    queueDepth: 2,
  },
  {
    id: "SH-03",
    name: "Cloud Telephony Call-Event Bridge",
    category: "Telephony",
    status: "Healthy",
    lastSuccessAt: minsAgo(2),
    nextRunAt: null,
    lastFailureReason: null,
    queueDepth: 0,
  },
  {
    id: "SH-04",
    name: "WhatsApp Business API Webhook",
    category: "Messaging",
    status: "Warning",
    lastSuccessAt: minsAgo(18),
    nextRunAt: null,
    lastFailureReason: "2 template messages failed (opt-out / DND filter)",
    queueDepth: 4,
  },
  {
    id: "SH-05",
    name: "Email SMTP Relay",
    category: "Messaging",
    status: "Healthy",
    lastSuccessAt: hoursAgo(1),
    nextRunAt: null,
    lastFailureReason: null,
    queueDepth: 0,
  },
  {
    id: "SH-06",
    name: "WordPress / Houzez Listing Sync",
    category: "Website",
    status: "Healthy",
    lastSuccessAt: minsAgo(22),
    nextRunAt: null,
    lastFailureReason: null,
    queueDepth: 1,
  },
  {
    id: "SH-07",
    name: "99acres / Magicbricks Analytics Feed",
    category: "Portals",
    status: "Warning",
    lastSuccessAt: daysAgo(2),
    nextRunAt: null,
    lastFailureReason: "Portal view/reach API not connected — manual proof active",
    queueDepth: 0,
  },
  {
    id: "SH-08",
    name: "Nightly Encrypted DB & Media Backup",
    category: "Backup",
    status: "Failed",
    lastSuccessAt: daysAgo(2, 2),
    nextRunAt: daysFromNow(1, 2),
    lastFailureReason: "Object storage bucket at 94% quota — snapshot checksum failed",
    queueDepth: 1,
  },
];
