"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  UserPlus,
  ExternalLink,
  SlidersHorizontal,
  Lock,
  ArrowUp,
  ArrowDown,
  Sparkles,
  CheckCheck,
} from "lucide-react";
import { useCrmStore } from "@/store/useCrmStore";
import { getRoleScope, selectActionListByCategory } from "@/store/selectors";
import { ActionListItem } from "@/data/types";
import { ModalDialog, SideDrawer, StatusBadge } from "@/components/ui/Primitives";
import { DrilldownPayload } from "./DrilldownDrawer";
import { cn } from "@/lib/formatters";

export function OwnerActionList({
  onOpenRecord,
}: {
  onOpenRecord: (payload: DrilldownPayload) => void;
}) {
  const categories = useCrmStore((s) => s.actionCategories);
  const leads = useCrmStore((s) => s.leads);
  const siteVisits = useCrmStore((s) => s.siteVisits);
  const bookings = useCrmStore((s) => s.bookings);
  const properties = useCrmStore((s) => s.properties);
  const campaigns = useCrmStore((s) => s.campaigns);
  const employees = useCrmStore((s) => s.employees);
  const doneActionIds = useCrmStore((s) => s.doneActionIds);
  const snoozedActions = useCrmStore((s) => s.snoozedActions);
  const branchId = useCrmStore((s) => s.branchId);
  const dateFilter = useCrmStore((s) => s.dateFilter);
  const roleView = useCrmStore((s) => s.roleView);

  const markActionDone = useCrmStore((s) => s.markActionDone);
  const snoozeAction = useCrmStore((s) => s.snoozeAction);
  const reassignAction = useCrmStore((s) => s.reassignAction);
  const updateActionCategory = useCrmStore((s) => s.updateActionCategory);
  const reorderActionCategories = useCrmStore((s) => s.reorderActionCategories);

  const scope = getRoleScope(roleView);

  const [selectedCatId, setSelectedCatId] = useState<number | "ALL_URGENT">("ALL_URGENT");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [viewAllCatId, setViewAllCatId] = useState<number | null>(null);

  const [snoozeTarget, setSnoozeTarget] = useState<ActionListItem | null>(null);
  const [snoozeDate, setSnoozeDate] = useState("2026-12-17");
  const [snoozeReason, setSnoozeReason] = useState("");

  const [reassignTarget, setReassignTarget] = useState<ActionListItem | null>(null);
  const [reassignEmpId, setReassignEmpId] = useState(employees[0]?.id ?? "EMP-01");
  const [reassignReason, setReassignReason] = useState("");

  const itemsByCategory = useMemo(
    () =>
      selectActionListByCategory({
        categories,
        leads,
        siteVisits,
        bookings,
        properties,
        campaigns,
        employees,
        doneActionIds,
        snoozedActions,
        ctx: { branchId, dateFilter, roleView },
      }),
    [
      categories,
      leads,
      siteVisits,
      bookings,
      properties,
      campaigns,
      employees,
      doneActionIds,
      snoozedActions,
      branchId,
      dateFilter,
      roleView,
    ]
  );

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const enabledCategories = orderedCategories.filter((c) => c.enabled);

  const allUrgentItems = useMemo(() => {
    const all: ActionListItem[] = [];
    for (const c of enabledCategories) {
      if (c.permissionRequired === "view_brokerage" && !scope.canViewBrokerage) continue;
      all.push(...(itemsByCategory[c.id] ?? []));
    }
    const sevWeight = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    return all.sort((a, b) => sevWeight[a.severity] - sevWeight[b.severity] || b.daysLate - a.daysLate);
  }, [enabledCategories, itemsByCategory, scope.canViewBrokerage]);

  const totalPending = allUrgentItems.length;

  const activeCategory =
    selectedCatId === "ALL_URGENT"
      ? null
      : enabledCategories.find((c) => c.id === selectedCatId) ?? null;

  const isSelectedBrokerageLocked =
    activeCategory?.permissionRequired === "view_brokerage" && !scope.canViewBrokerage;

  const visibleItems =
    selectedCatId === "ALL_URGENT"
      ? allUrgentItems
      : isSelectedBrokerageLocked
      ? []
      : itemsByCategory[selectedCatId] ?? [];

  const empObj = (id: string) => employees.find((e) => e.id === id);
  const canAct = roleView !== "telecaller";

  const moveCategoryOrder = (id: number, dir: -1 | 1) => {
    const idx = orderedCategories.findIndex((c) => c.id === id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= orderedCategories.length) return;
    const ids = orderedCategories.map((c) => c.id);
    [ids[idx], ids[swapIdx]] = [ids[swapIdx], ids[idx]];
    reorderActionCategories(ids);
  };

  const viewAllCategory = orderedCategories.find((c) => c.id === viewAllCatId) ?? null;
  const viewAllItems = viewAllCatId ? itemsByCategory[viewAllCatId] ?? [] : [];

  const renderActionRow = (item: ActionListItem) => {
    const emp = empObj(item.responsibleEmployeeId);
    const catTitle = categories.find((c) => c.id === item.categoryId)?.title;
    const accentBar =
      item.severity === "Critical"
        ? "bg-[var(--status-crit)]"
        : item.severity === "High"
        ? "bg-[var(--status-warn)]"
        : "bg-[var(--accent-gold)]";

    return (
      <motion.div
        key={item.id}
        layout
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0, overflow: "hidden" }}
        transition={{ duration: 0.2 }}
        className="relative hv-card-inner p-3.5 pl-4 flex flex-col md:flex-row md:items-center justify-between gap-3 overflow-hidden hover:border-[var(--accent-gold)]/35 transition-colors"
      >
        <div className={cn("absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full", accentBar)} />

        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[13px] font-semibold text-[var(--text-primary)]">
              {item.recordName}
            </span>
            <StatusBadge
              label={item.daysLate > 0 ? `${item.daysLate}d late` : "Due today"}
              tone={
                item.severity === "Critical"
                  ? "crit"
                  : item.severity === "High"
                  ? "warn"
                  : "info"
              }
            />
            {selectedCatId === "ALL_URGENT" && catTitle && (
              <span className="text-[11px] text-[var(--text-muted)]">· {catTitle}</span>
            )}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{item.reason}</p>
          <div className="flex items-center gap-2 pt-0.5 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] text-[9px] font-bold">
              {emp?.avatarInitials ?? "HV"}
            </span>
            <span className="text-[var(--text-secondary)] font-medium">
              {emp?.name ?? item.responsibleEmployeeId}
            </span>
            <span>· {emp?.roleLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() =>
              onOpenRecord({
                kind: "record",
                recordType: item.recordType,
                recordId: item.recordId,
                title: item.recordName,
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-gold)]/50 text-[var(--text-primary)] transition"
          >
            <ExternalLink className="w-3 h-3" />
            Open
          </button>

          {canAct && (
            <>
              <button
                type="button"
                onClick={() => markActionDone(item.id, item.recordName)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--status-ok-bg)] text-[var(--status-ok)] hover:brightness-110 transition"
              >
                <CheckCircle2 className="w-3 h-3" />
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  setSnoozeTarget(item);
                  setSnoozeReason("");
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--status-warn-bg)] text-[var(--status-warn)] hover:brightness-110 transition"
              >
                <Clock className="w-3 h-3" />
                Snooze
              </button>
              <button
                type="button"
                onClick={() => {
                  setReassignTarget(item);
                  setReassignEmpId(item.responsibleEmployeeId);
                  setReassignReason("");
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] hover:brightness-110 transition"
              >
                <UserPlus className="w-3 h-3" />
                Reassign
              </button>
            </>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <section aria-label="Owner Action List" className="hv-card p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Owner Action List
            </h2>
            <StatusBadge label={`${totalPending} decisions pending`} tone="gold" />
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Prioritized decision queue across all 10 CRM rules · Every count opens the exact records behind it
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeCategory && !isSelectedBrokerageLocked && (
            <button
              type="button"
              onClick={() => setViewAllCatId(activeCategory.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] hover:brightness-110 transition"
            >
              View all ({visibleItems.length})
            </button>
          )}
          {roleView === "owner" && (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[var(--border-strong)] hover:border-[var(--accent-gold)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              Settings
            </button>
          )}
        </div>
      </div>

      {/* Category Pill Rail (all 10 categories cleanly accessible without vertical clutter) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCatId("ALL_URGENT")}
          className={cn(
            "shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors",
            selectedCatId === "ALL_URGENT"
              ? "bg-[var(--accent-gold)] text-[#070D19] border-[var(--accent-gold)] font-semibold"
              : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
          )}
        >
          <span>Priority Queue</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-black/15 tabular-nums">
            {totalPending}
          </span>
        </button>

        {enabledCategories.map((cat) => {
          const locked = cat.permissionRequired === "view_brokerage" && !scope.canViewBrokerage;
          const count = itemsByCategory[cat.id]?.length ?? 0;
          const active = selectedCatId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCatId(cat.id)}
              className={cn(
                "shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors",
                active
                  ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--accent-gold)]/50 font-semibold"
                  : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
              )}
            >
              {locked && <Lock className="w-3 h-3 text-[var(--text-muted)]" />}
              <span>{cat.title}</span>
              {!locked && (
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums",
                    count > 0
                      ? "bg-[var(--accent-gold)]/20 text-[var(--accent-gold)]"
                      : "bg-[var(--status-ok-bg)] text-[var(--status-ok)]"
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Queue List */}
      {isSelectedBrokerageLocked ? (
        <div className="hv-card-inner p-6 text-center space-y-1.5">
          <Lock className="w-5 h-5 text-[var(--text-muted)] mx-auto" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Brokerage Claims Locked
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            This category requires the <strong>View brokerage details</strong> permission. Switch &ldquo;View as&rdquo; to Owner to inspect claims.
          </p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="hv-card-inner p-6 text-center space-y-1">
          <CheckCheck className="w-5 h-5 text-[var(--status-ok)] mx-auto" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Nothing needs attention
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            All rules clear · Last checked 11:28 AM IST
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {visibleItems.slice(0, 5).map(renderActionRow)}
          </AnimatePresence>
          {visibleItems.length > 5 && (
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  activeCategory
                    ? setViewAllCatId(activeCategory.id)
                    : setSelectedCatId(visibleItems[0].categoryId)
                }
                className="text-xs font-semibold text-[var(--accent-gold)] hover:underline"
              >
                Show all {visibleItems.length} items in drawer →
              </button>
            </div>
          )}
        </div>
      )}

      {/* View All Drawer */}
      <SideDrawer
        open={Boolean(viewAllCategory)}
        onClose={() => setViewAllCatId(null)}
        title={viewAllCategory ? `${viewAllCategory.title} (${viewAllItems.length})` : ""}
        subtitle={viewAllCategory?.description}
      >
        <div className="space-y-2.5">
          {viewAllItems.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-6 text-center">
              Nothing needs attention · Last checked 11:28 AM IST
            </p>
          ) : (
            <AnimatePresence mode="popLayout">
              {viewAllItems.map(renderActionRow)}
            </AnimatePresence>
          )}
        </div>
      </SideDrawer>

      {/* Admin Settings Drawer */}
      <SideDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Owner Action List Settings"
        subtitle="Toggle categories, adjust thresholds, and set display order"
      >
        <div className="space-y-3">
          {orderedCategories.map((cat, idx) => (
            <div key={cat.id} className="hv-card-inner p-3.5 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cat.enabled}
                    onChange={(e) =>
                      updateActionCategory(cat.id, { enabled: e.target.checked })
                    }
                    className="accent-[#D4AF37]"
                  />
                  <span>{cat.title}</span>
                </label>
                <p className="text-[11px] text-[var(--text-secondary)]">{cat.description}</p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] text-[var(--text-muted)]">Threshold (days):</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={cat.thresholdDays}
                    onChange={(e) =>
                      updateActionCategory(cat.id, {
                        thresholdDays: Number(e.target.value) || 0,
                      })
                    }
                    className="w-16 px-2 py-0.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs tabular-nums"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveCategoryOrder(cat.id, -1)}
                  aria-label="Move category up"
                  className="p-1 rounded border border-[var(--border-strong)] disabled:opacity-30"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === orderedCategories.length - 1}
                  onClick={() => moveCategoryOrder(cat.id, 1)}
                  aria-label="Move category down"
                  className="p-1 rounded border border-[var(--border-strong)] disabled:opacity-30"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </SideDrawer>

      {/* Snooze Modal */}
      <ModalDialog
        open={Boolean(snoozeTarget)}
        onClose={() => setSnoozeTarget(null)}
        title="Snooze Action Item"
        subtitle={snoozeTarget?.recordName}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!snoozeTarget || !snoozeReason.trim()) return;
            snoozeAction(snoozeTarget.id, snoozeDate, snoozeReason.trim(), snoozeTarget.recordName);
            setSnoozeTarget(null);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">
              Snooze until date *
            </label>
            <input
              type="date"
              required
              value={snoozeDate}
              onChange={(e) => setSnoozeDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">
              Reason (required) *
            </label>
            <textarea
              required
              rows={3}
              value={snoozeReason}
              onChange={(e) => setSnoozeReason(e.target.value)}
              placeholder="e.g., Buyer requested callback tomorrow afternoon after family review"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSnoozeTarget(null)}
              className="px-3 py-1.5 rounded-xl border border-[var(--border-strong)] text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl font-semibold bg-[var(--accent-gold)] text-[#070D19]"
            >
              Confirm Snooze
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Reassign Modal */}
      <ModalDialog
        open={Boolean(reassignTarget)}
        onClose={() => setReassignTarget(null)}
        title="Reassign Responsibility"
        subtitle={reassignTarget?.recordName}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reassignTarget || !reassignReason.trim()) return;
            reassignAction(
              reassignTarget.id,
              reassignTarget.recordType,
              reassignTarget.recordId,
              reassignEmpId,
              reassignReason.trim()
            );
            setReassignTarget(null);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">
              Assign to team member *
            </label>
            <select
              value={reassignEmpId}
              onChange={(e) => setReassignEmpId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.roleLabel})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">
              Reassignment reason (required for audit trail) *
            </label>
            <textarea
              required
              rows={3}
              value={reassignReason}
              onChange={(e) => setReassignReason(e.target.value)}
              placeholder="e.g., Workload balancing — assignee on field visit"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReassignTarget(null)}
              className="px-3 py-1.5 rounded-xl border border-[var(--border-strong)] text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl font-semibold bg-[var(--accent-gold)] text-[#070D19]"
            >
              Confirm Reassign
            </button>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
}
