export type RoleView = "owner" | "branch_manager" | "telecaller";

export type DateFilterKey = "today" | "yesterday" | "this_week" | "this_month" | "custom";

export type LeadSource =
  | "website"
  | "99acres"
  | "Magicbricks"
  | "Meta ad"
  | "WhatsApp"
  | "walk-in"
  | "referral"
  | "call";

export type PipelineStage =
  | "Enquiry"
  | "Qualified"
  | "Visit"
  | "Offer"
  | "Negotiation"
  | "Booking"
  | "Brokerage received"
  | "Lost";

export type LeadTemperature = "Hot" | "Warm" | "Cold";

export type EmployeeRole =
  | "telecaller"
  | "site_visit_agent"
  | "listing_coordinator"
  | "team_manager"
  | "sales_agent";

export type CallVerification =
  | "System Verified"
  | "CRM Logged / Unverified"
  | "Pending Verification";

export type CallOutcome =
  | "connected"
  | "no_answer"
  | "busy"
  | "invalid_number"
  | "callback_requested";

export type WhatsAppStatus = "queued" | "sent" | "delivered" | "read" | "failed";

export type VisitStatus = "planned" | "completed" | "rescheduled" | "cancelled" | "no_show";

export type VisitVerification = "GPS + OTP" | "GPS + Photo" | "Unverified" | "Not Applicable";

export type FeedbackStatus = "Pending" | "Received" | "Expired";

export type ExceptionType =
  | "lead_response_breach"
  | "follow_up_overdue"
  | "manual_contact_spike"
  | "visit_report_incomplete"
  | "visit_verification_issue"
  | "posting_proof_missing"
  | "listing_stale_zero_enquiry"
  | "data_integrity_pattern"
  | "integration_report_failure"
  | "customer_experience_issue";

export type ExceptionSeverity = "Critical" | "High" | "Medium" | "Low";

export type ExceptionStatus =
  | "Detected"
  | "Open"
  | "Acknowledged"
  | "Assigned"
  | "In progress"
  | "Resolved"
  | "Dismissed";

export type PostingChannel =
  | "Homevilla Houzez"
  | "99acres"
  | "Magicbricks"
  | "Instagram"
  | "Facebook"
  | "YouTube"
  | "WhatsApp Business";

export type UnitStatus = "available" | "hold" | "booked" | "sold";

export interface Branch {
  id: string;
  name: string;
  cityLabel: string;
  managerId: string;
}

export interface TargetHistoryEntry {
  id: string;
  metric: string;
  oldValue: number | null;
  newValue: number;
  effectiveDate: string;
  changedBy: string;
  changedAt: string;
  reason: string;
}

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  roleLabel: string;
  branchId: string;
  phone: string;
  email: string;
  avatarInitials: string;
  attendance: {
    status: "Present" | "Late" | "Absent" | "On Leave" | "Field Work";
    checkIn: string | null;
    lunchOut: string | null;
    lunchIn: string | null;
    lunchDurationMin: number | null;
    lunchOverrunMin: number;
    checkOut: string | null;
  };
  tasksOverdue: number;
  handoverPending: boolean;
  targets: Record<string, number | null>;
  targetHistory: TargetHistoryEntry[];
}

export interface ProjectUnit {
  id: string;
  unitNumber: string;
  tower: string;
  floor: number;
  bhk: string;
  areaSqFt: number;
  priceInr: number;
  status: UnitStatus;
  holdLeadId?: string;
  holdExpiresAt?: string;
}

export interface Property {
  id: string;
  title: string;
  type: "project" | "resale" | "rental" | "commercial";
  developer: string;
  city: "Mumbai" | "Navi Mumbai" | "Thane" | "Pune" | "Nashik";
  locality: string;
  branchId: string;
  priceInr: number;
  bhkOptions: string[];
  areaSqFt: number;
  assignedTo: string;
  lastConfirmedAt: string;
  priceOutdatedDays: number;
  listingPermissionExpiry: string | null;
  developerRegExpiry: string | null;
  zeroEnquiryDays: number;
  zeroEnquirySnoozedUntil: string | null;
  zeroEnquirySnoozeReason: string | null;
  thumbnailPalette: [string, string];
  units: ProjectUnit[];
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  source: LeadSource;
  campaignId: string | null;
  branchId: string;
  assignedTo: string; // current assignee
  createdBy: string;  // record creator
  stage: PipelineStage;
  temperature: LeadTemperature;
  createdAt: string;
  firstQualifyingActionAt: string | null;
  slaTargetMin: number;
  nextFollowUpAt: string | null;
  lastActivityAt: string;
  daysInStage: number;
  escalationOpen: boolean;
  qualification: {
    requirement: "Buy" | "Rent" | "Invest" | "Commercial";
    area: string;
    budgetInr: number;
    configuration: string;
    purpose: "End-use" | "Investment" | "Corporate lease";
    timeline: "Immediate" | "1-3 months" | "3-6 months" | "6+ months";
  };
  propertyId: string | null;
}

export interface CallWhatsAppEvent {
  id: string;
  leadId: string;
  employeeId: string;
  ownerAtEventTime: string;
  channel: "call" | "whatsapp";
  direction: "outbound" | "inbound";
  verification: CallVerification;
  outcome?: CallOutcome;
  whatsappStatus?: WhatsAppStatus;
  templateName?: string;
  durationSec: number;
  timestamp: string;
  note?: string;
}

export interface SiteVisit {
  id: string;
  leadId: string;
  propertyId: string;
  agentId: string;
  ownerAtEventTime: string;
  branchId: string;
  plannedAt: string;
  actualArrivalAt: string | null;
  checkInAt: string | null;
  checkOutAt: string | null;
  durationMin: number | null;
  customerConfirmed: boolean;
  status: VisitStatus;
  verification: VisitVerification;
  outcome: string | null;
  feedbackStatus: FeedbackStatus;
  rating: number | null; // never fabricated when Pending/Expired
  followUpTaskId: string | null;
  followUpOverdue: boolean;
  incompleteDraft: boolean;
  missingItems: string[];
}

export interface BookingDeal {
  id: string;
  leadId: string;
  propertyId: string;
  unitNumber: string;
  salesAgentId: string;
  branchId: string;
  agreedPriceInr: number;
  stage: "Offer" | "Negotiation" | "Booking" | "Agreement" | "Registered";
  daysInStage: number;
  milestoneOverdue: boolean;
  waitingOnDocs: boolean;
  blockedReason: string | null;
  overdueDocName: string | null;
  brokerageClaimStatus: "Not yet due" | "Ready to claim" | "Submitted" | "Overdue" | "Received";
  brokerageAmountInr: number;
  expectedPaymentDate: string | null;
  createdAt: string;
}

export interface ExceptionHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  note?: string;
}

export interface CrmException {
  id: string;
  deterministicKey: string;
  type: ExceptionType;
  typeLabel: string;
  severity: ExceptionSeverity;
  status: ExceptionStatus;
  recordType: "Lead" | "Visit" | "Property" | "Booking" | "Employee" | "System";
  recordId: string;
  recordLabel: string;
  employeeId: string | null;
  branchId: string;
  rule: string;
  evidence: string;
  detectedAt: string;
  dueAt: string;
  escalationCountdownMin: number | null;
  ownerId: string;
  isRepeat: boolean;
  retryCount: number;
  resolutionNote: string | null;
  dismissReason: "False positive" | "Not applicable" | null;
  history: ExceptionHistoryEntry[];
}

export interface PostingEntry {
  id: string;
  propertyId: string;
  channel: PostingChannel;
  employeeId: string;
  action: "Posted" | "Updated" | "Removed";
  timestamp: string;
  liveUrl: string | null;
  proofStatus: "Verified" | "Staff Reported" | "Proof Missing";
  approvalStatus: "Approved" | "Pending" | "Failed" | "Expired";
  staleVerification: boolean;
  enquiriesCount: number;
  visitsCount: number;
  bookingsCount: number;
}

export interface Campaign {
  id: string;
  name: string;
  channel: LeadSource;
  branchId: string;
  budgetInr: number;
  spendInr: number;
  leadsCount: number;
  invalidOrUnreachableCount: number;
  poorQualityFlag: boolean;
  reason: string;
}

export interface ReportDelivery {
  id: string;
  reportName: string;
  scheduledAt: string;
  attemptedAt: string;
  deliveredAt: string | null;
  status: "Delivered" | "Failed" | "Retried";
  retryCount: number;
  failureReason: string | null;
  recipientsCount: number;
}

export interface SystemHealthItem {
  id: string;
  name: string;
  category: string;
  status: "Healthy" | "Warning" | "Failed";
  lastSuccessAt: string;
  nextRunAt: string | null;
  lastFailureReason: string | null;
  queueDepth: number;
}

export interface ActionListCategoryConfig {
  id: number;
  key: string;
  title: string;
  description: string;
  enabled: boolean;
  thresholdDays: number;
  order: number;
  permissionRequired?: "view_brokerage";
}

export interface ActionListItem {
  id: string;
  categoryId: number;
  recordType: "Lead" | "Visit" | "Booking" | "Property" | "Campaign" | "Task";
  recordId: string;
  recordName: string;
  reason: string;
  daysLate: number;
  responsibleEmployeeId: string;
  branchId: string;
  severity: ExceptionSeverity;
  snoozedUntil?: string;
  snoozeReason?: string;
}
