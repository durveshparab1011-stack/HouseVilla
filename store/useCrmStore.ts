"use client";

import { create } from "zustand";
import {
  ActionListCategoryConfig,
  BookingDeal,
  Campaign,
  CallWhatsAppEvent,
  CrmException,
  DateFilterKey,
  Employee,
  ExceptionStatus,
  Lead,
  PostingEntry,
  Property,
  ReportDelivery,
  RoleView,
  SiteVisit,
  SystemHealthItem,
} from "@/data/types";
import {
  ANCHOR_NOW_ISO,
  BRANCHES,
  CAMPAIGNS,
  DEFAULT_ACTION_LIST_CATEGORIES,
  EMPLOYEES,
} from "@/data/org";
import { PROPERTIES } from "@/data/properties";
import { CALL_WHATSAPP_EVENTS, LEADS } from "@/data/leads";
import {
  BOOKINGS,
  EXCEPTIONS,
  POSTING_ENTRIES,
  REPORT_DELIVERIES,
  SITE_VISITS,
  SYSTEM_HEALTH_ITEMS,
} from "@/data/operations";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  canUndo?: boolean;
}

interface UndoSnapshot {
  doneActionIds: Record<string, boolean>;
  snoozedActions: Record<string, { until: string; reason: string }>;
  leads: Lead[];
  siteVisits: SiteVisit[];
  bookings: BookingDeal[];
  properties: Property[];
  employees: Employee[];
  label: string;
}

export interface ReportSettings {
  scheduleTimeIST: string;
  recipients: string[];
  dailyEnabled: boolean;
  weeklyEnabled: boolean;
  monthlyEnabled: boolean;
  lastUpdatedBy: string;
  lastUpdatedAt: string;
}

export interface CrmState {
  // Core domain state
  branches: typeof BRANCHES;
  employees: Employee[];
  properties: Property[];
  leads: Lead[];
  events: CallWhatsAppEvent[];
  siteVisits: SiteVisit[];
  bookings: BookingDeal[];
  exceptions: CrmException[];
  postings: PostingEntry[];
  campaigns: Campaign[];
  reportDeliveries: ReportDelivery[];
  systemHealth: SystemHealthItem[];

  // Global Shell / Filter State
  theme: "dark" | "light";
  sidebarCollapsed: boolean;
  branchId: string;
  dateFilter: DateFilterKey;
  customStart: string;
  customEnd: string;
  roleView: RoleView;
  viewMode: "detailed" | "compact";

  // Control Room layout & Action List state
  cardOrder: string[];
  pinnedCards: string[];
  actionCategories: ActionListCategoryConfig[];
  doneActionIds: Record<string, boolean>;
  snoozedActions: Record<string, { until: string; reason: string }>;

  // Scorecards & Reports settings
  weightedScoreEnabled: boolean;
  reportSettings: ReportSettings;

  // UI Overlays
  commandPaletteOpen: boolean;
  demoTourActive: boolean;
  demoStepIndex: number;
  toasts: ToastMessage[];
  undoStack: UndoSnapshot[];

  // Actions
  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  setBranchId: (id: string) => void;
  setDateFilter: (f: DateFilterKey) => void;
  setCustomRange: (start: string, end: string) => void;
  setRoleView: (r: RoleView) => void;
  setViewMode: (m: "detailed" | "compact") => void;
  setCardOrder: (order: string[]) => void;
  togglePinCard: (cardId: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  startDemoTour: () => void;
  setDemoStepIndex: (idx: number) => void;
  stopDemoTour: () => void;
  dismissToast: (id: string) => void;
  addToast: (t: Omit<ToastMessage, "id">) => void;

  // Action List mutations
  markActionDone: (actionId: string, label: string) => void;
  snoozeAction: (actionId: string, until: string, reason: string, label: string) => void;
  reassignAction: (
    actionId: string,
    recordType: string,
    recordId: string,
    newEmployeeId: string,
    reason: string
  ) => void;
  undoLastAction: () => void;
  updateActionCategory: (
    categoryId: number,
    patch: Partial<ActionListCategoryConfig>
  ) => void;
  reorderActionCategories: (orderedIds: number[]) => void;

  // Exception queue mutations
  transitionException: (
    exceptionId: string,
    nextStatus: ExceptionStatus,
    payload: {
      actor: string;
      note?: string;
      assigneeId?: string;
      dismissReason?: "False positive" | "Not applicable";
    }
  ) => void;

  // Scorecards mutations
  toggleWeightedScore: () => void;
  updateEmployeeTarget: (
    employeeId: string,
    metric: string,
    newValue: number,
    effectiveDate: string,
    reason: string
  ) => void;

  // Listings / Property mutations
  snoozeZeroEnquiry: (propertyId: string, until: string, reason: string) => void;
  confirmPropertyPrice: (propertyId: string) => void;

  // Reports & Health mutations
  updateReportSettings: (patch: Partial<ReportSettings>) => void;
  retrySystemJob: (jobId: string) => void;
}

const DEFAULT_CARD_ORDER = [
  "card-intake",
  "card-followup",
  "card-telecaller",
  "card-visits",
  "card-publishing",
  "card-bookings",
  "card-staff",
  "card-health",
];

export const useCrmStore = create<CrmState>((set, get) => ({
  branches: BRANCHES,
  employees: EMPLOYEES,
  properties: PROPERTIES,
  leads: LEADS,
  events: CALL_WHATSAPP_EVENTS,
  siteVisits: SITE_VISITS,
  bookings: BOOKINGS,
  exceptions: EXCEPTIONS,
  postings: POSTING_ENTRIES,
  campaigns: CAMPAIGNS,
  reportDeliveries: REPORT_DELIVERIES,
  systemHealth: SYSTEM_HEALTH_ITEMS,

  theme: "dark",
  sidebarCollapsed: false,
  branchId: "ALL",
  dateFilter: "today",
  customStart: "2026-12-01",
  customEnd: "2026-12-16",
  roleView: "owner",
  viewMode: "detailed",

  cardOrder: DEFAULT_CARD_ORDER,
  pinnedCards: [],
  actionCategories: DEFAULT_ACTION_LIST_CATEGORIES,
  doneActionIds: {},
  snoozedActions: {},

  weightedScoreEnabled: false,
  reportSettings: {
    scheduleTimeIST: "19:30",
    recipients: [
      "arjun.malhotra@homevillarealty.in",
      "nikhil.k@homevillarealty.in",
      "priya.m@homevillarealty.in",
    ],
    dailyEnabled: true,
    weeklyEnabled: true,
    monthlyEnabled: true,
    lastUpdatedBy: "Arjun Malhotra (Owner)",
    lastUpdatedAt: "2026-12-14T18:15:00+05:30",
  },

  commandPaletteOpen: false,
  demoTourActive: false,
  demoStepIndex: 0,
  toasts: [],
  undoStack: [],

  setTheme: (theme) => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute("content", theme);
      try {
        localStorage.setItem("hv-theme", theme);
      } catch {
        // ignore storage errors
      }
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    get().setTheme(next);
  },

  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setBranchId: (branchId) => set({ branchId }),
  setDateFilter: (dateFilter) => set({ dateFilter }),
  setCustomRange: (customStart, customEnd) =>
    set({ customStart, customEnd, dateFilter: "custom" }),
  setRoleView: (roleView) => set({ roleView }),
  setViewMode: (viewMode) => set({ viewMode }),
  setCardOrder: (cardOrder) => set({ cardOrder }),
  togglePinCard: (cardId) =>
    set((s) => ({
      pinnedCards: s.pinnedCards.includes(cardId)
        ? s.pinnedCards.filter((id) => id !== cardId)
        : [...s.pinnedCards, cardId],
    })),

  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  startDemoTour: () => set({ demoTourActive: true, demoStepIndex: 0 }),
  setDemoStepIndex: (demoStepIndex) => set({ demoStepIndex }),
  stopDemoTour: () => set({ demoTourActive: false, demoStepIndex: 0 }),

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  addToast: (t) => {
    const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...t, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, t.canUndo ? 10000 : 5500);
  },

  markActionDone: (actionId, label) => {
    const s = get();
    const snapshot: UndoSnapshot = {
      doneActionIds: { ...s.doneActionIds },
      snoozedActions: { ...s.snoozedActions },
      leads: s.leads,
      siteVisits: s.siteVisits,
      bookings: s.bookings,
      properties: s.properties,
      employees: s.employees,
      label: `Marked done: ${label}`,
    };
    set({
      doneActionIds: { ...s.doneActionIds, [actionId]: true },
      undoStack: [...s.undoStack.slice(-4), snapshot],
    });
    s.addToast({
      title: "Action completed",
      description: label,
      canUndo: true,
    });
  },

  snoozeAction: (actionId, until, reason, label) => {
    const s = get();
    const snapshot: UndoSnapshot = {
      doneActionIds: { ...s.doneActionIds },
      snoozedActions: { ...s.snoozedActions },
      leads: s.leads,
      siteVisits: s.siteVisits,
      bookings: s.bookings,
      properties: s.properties,
      employees: s.employees,
      label: `Snoozed: ${label}`,
    };
    set({
      snoozedActions: { ...s.snoozedActions, [actionId]: { until, reason } },
      undoStack: [...s.undoStack.slice(-4), snapshot],
    });
    s.addToast({
      title: `Snoozed until ${until}`,
      description: `${label} — Reason: ${reason}`,
      canUndo: true,
    });
  },

  reassignAction: (actionId, recordType, recordId, newEmployeeId, reason) => {
    const s = get();
    const emp = s.employees.find((e) => e.id === newEmployeeId);
    const snapshot: UndoSnapshot = {
      doneActionIds: { ...s.doneActionIds },
      snoozedActions: { ...s.snoozedActions },
      leads: s.leads,
      siteVisits: s.siteVisits,
      bookings: s.bookings,
      properties: s.properties,
      employees: s.employees,
      label: `Reassigned ${recordId}`,
    };

    const nextLeads =
      recordType === "Lead"
        ? s.leads.map((l) =>
            l.id === recordId ? { ...l, assignedTo: newEmployeeId } : l
          )
        : s.leads;
    const nextVisits =
      recordType === "Visit"
        ? s.siteVisits.map((v) =>
            v.id === recordId ? { ...v, agentId: newEmployeeId } : v
          )
        : s.siteVisits;
    const nextBookings =
      recordType === "Booking"
        ? s.bookings.map((b) =>
            b.id === recordId ? { ...b, salesAgentId: newEmployeeId } : b
          )
        : s.bookings;
    const nextProps =
      recordType === "Property"
        ? s.properties.map((p) =>
            p.id === recordId ? { ...p, assignedTo: newEmployeeId } : p
          )
        : s.properties;

    set({
      leads: nextLeads,
      siteVisits: nextVisits,
      bookings: nextBookings,
      properties: nextProps,
      doneActionIds: { ...s.doneActionIds, [actionId]: true },
      undoStack: [...s.undoStack.slice(-4), snapshot],
    });
    s.addToast({
      title: `Reassigned to ${emp?.name ?? newEmployeeId}`,
      description: `Reason: ${reason}`,
      canUndo: true,
    });
  },

  undoLastAction: () => {
    const s = get();
    if (s.undoStack.length === 0) return;
    const last = s.undoStack[s.undoStack.length - 1];
    set({
      doneActionIds: last.doneActionIds,
      snoozedActions: last.snoozedActions,
      leads: last.leads,
      siteVisits: last.siteVisits,
      bookings: last.bookings,
      properties: last.properties,
      employees: last.employees,
      undoStack: s.undoStack.slice(0, -1),
    });
    s.addToast({
      title: "Action undone",
      description: last.label,
      canUndo: false,
    });
  },

  updateActionCategory: (categoryId, patch) =>
    set((s) => ({
      actionCategories: s.actionCategories.map((c) =>
        c.id === categoryId ? { ...c, ...patch } : c
      ),
    })),

  reorderActionCategories: (orderedIds) =>
    set((s) => ({
      actionCategories: s.actionCategories
        .map((c) => ({ ...c, order: orderedIds.indexOf(c.id) + 1 }))
        .sort((a, b) => a.order - b.order),
    })),

  transitionException: (exceptionId, nextStatus, payload) => {
    const s = get();
    const nowIso = new Date().toISOString();
    set({
      exceptions: s.exceptions.map((ex) => {
        if (ex.id !== exceptionId) return ex;
        return {
          ...ex,
          status: nextStatus,
          ownerId: payload.assigneeId ?? ex.ownerId,
          resolutionNote:
            nextStatus === "Resolved" ? payload.note ?? ex.resolutionNote : ex.resolutionNote,
          dismissReason:
            nextStatus === "Dismissed"
              ? payload.dismissReason ?? ex.dismissReason
              : ex.dismissReason,
          history: [
            ...ex.history,
            {
              id: `EH-${Date.now()}`,
              timestamp: nowIso,
              actor: payload.actor,
              action: nextStatus,
              note: payload.note ?? payload.dismissReason,
            },
          ],
        };
      }),
    });
    s.addToast({
      title: `Exception ${exceptionId} → ${nextStatus}`,
      description: payload.note ?? payload.dismissReason,
    });
  },

  toggleWeightedScore: () =>
    set((s) => ({ weightedScoreEnabled: !s.weightedScoreEnabled })),

  updateEmployeeTarget: (employeeId, metric, newValue, effectiveDate, reason) => {
    const s = get();
    set({
      employees: s.employees.map((emp) => {
        if (emp.id !== employeeId) return emp;
        const oldValue = emp.targets[metric] ?? null;
        return {
          ...emp,
          targets: { ...emp.targets, [metric]: newValue },
          targetHistory: [
            {
              id: `TH-${Date.now()}`,
              metric,
              oldValue,
              newValue,
              effectiveDate,
              changedBy: "Arjun Malhotra (Owner)",
              changedAt: ANCHOR_NOW_ISO,
              reason,
            },
            ...emp.targetHistory,
          ],
        };
      }),
    });
    s.addToast({
      title: "Target updated",
      description: `${metric} set to ${newValue} effective ${effectiveDate}`,
    });
  },

  snoozeZeroEnquiry: (propertyId, until, reason) => {
    const s = get();
    set({
      properties: s.properties.map((p) =>
        p.id === propertyId
          ? { ...p, zeroEnquirySnoozedUntil: until, zeroEnquirySnoozeReason: reason }
          : p
      ),
    });
    s.addToast({
      title: `Zero-enquiry flag snoozed`,
      description: `${propertyId} until ${until} — ${reason}`,
    });
  },

  confirmPropertyPrice: (propertyId) => {
    const s = get();
    set({
      properties: s.properties.map((p) =>
        p.id === propertyId
          ? { ...p, priceOutdatedDays: 0, lastConfirmedAt: new Date().toISOString() }
          : p
      ),
    });
    s.addToast({
      title: "Price & availability confirmed",
      description: `${propertyId} marked fresh as of today`,
    });
  },

  updateReportSettings: (patch) =>
    set((s) => ({
      reportSettings: {
        ...s.reportSettings,
        ...patch,
        lastUpdatedBy: "Arjun Malhotra (Owner)",
        lastUpdatedAt: new Date().toISOString(),
      },
    })),

  retrySystemJob: (jobId) => {
    const s = get();
    set({
      systemHealth: s.systemHealth.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: "Healthy",
              lastSuccessAt: new Date().toISOString(),
              lastFailureReason: null,
              queueDepth: 0,
            }
          : j
      ),
    });
    s.addToast({
      title: "System job retried & recovered",
      description: `${jobId} is now Healthy`,
    });
  },
}));
