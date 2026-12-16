"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { OwnerActionList } from "@/components/control-room/OwnerActionList";
import { DashboardCardsGrid } from "@/components/control-room/DashboardCardsGrid";
import { PipelineFunnel } from "@/components/control-room/PipelineFunnel";
import {
  DrilldownDrawer,
  DrilldownPayload,
} from "@/components/control-room/DrilldownDrawer";
import { useCrmStore } from "@/store/useCrmStore";
import { isWithinDateFilter, selectScopedLeads, scopeByRoleAndBranch } from "@/store/selectors";
import { formatINR } from "@/lib/formatters";
import { LayoutGrid, List, Play, PhoneCall, IndianRupee, ShieldAlert, Clock } from "lucide-react";

export default function OwnerControlRoomPage() {
  const [drilldown, setDrilldown] = useState<DrilldownPayload>(null);
  const viewMode = useCrmStore((s) => s.viewMode);
  const setViewMode = useCrmStore((s) => s.setViewMode);
  const startDemoTour = useCrmStore((s) => s.startDemoTour);

  const leads = useCrmStore((s) => s.leads);
  const bookings = useCrmStore((s) => s.bookings);
  const exceptions = useCrmStore((s) => s.exceptions);
  const branchId = useCrmStore((s) => s.branchId);
  const dateFilter = useCrmStore((s) => s.dateFilter);
  const roleView = useCrmStore((s) => s.roleView);

  const pulse = useMemo(() => {
    const ctx = { branchId, dateFilter, roleView };
    const scopedLeads = selectScopedLeads(leads, ctx).filter((l) =>
      isWithinDateFilter(l.createdAt, ctx)
    );
    const contacted = scopedLeads.filter((l) => Boolean(l.firstQualifyingActionAt)).length;
    const total = scopedLeads.length;
    const pct = total > 0 ? Math.round((contacted / total) * 100) : 0;

    const scopedBookings = scopeByRoleAndBranch(bookings, ctx);
    const pipelineValue = scopedBookings.reduce((s, b) => s + b.agreedPriceInr, 0);

    const criticalCount = scopeByRoleAndBranch(exceptions, ctx).filter(
      (ex) => ex.severity === "Critical" && ex.status !== "Resolved" && ex.status !== "Dismissed"
    ).length;

    return { contacted, total, pct, pipelineValue, criticalCount };
  }, [leads, bookings, exceptions, branchId, dateFilter, roleView]);

  return (
    <AppShell>
      <div className="space-y-6 hv-hero-glow rounded-3xl">
        {/* Control Room Executive Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-1">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-gold)]">
              16 Dec 2026 · Updated 2 min ago (Asia/Kolkata)
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[var(--text-primary)] mt-1 tracking-tight">
              Good evening. Here&apos;s how Homevilla Realty is doing today.
            </h1>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("detailed")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                  viewMode === "detailed"
                    ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Detailed
              </button>
              <button
                type="button"
                onClick={() => setViewMode("compact")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                  viewMode === "compact"
                    ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Compact
              </button>
            </div>

            <button
              type="button"
              onClick={startDemoTour}
              className="xl:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent-gold)] text-[#070D19]"
            >
              <Play className="w-3 h-3 fill-current" />
              Start demo
            </button>
          </div>
        </div>

        {/* Executive Pulse Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <Link
            href="/telecallers"
            className="hv-card p-4 flex items-center justify-between gap-3 hover:border-[var(--accent-gold)]/45 transition-colors"
          >
            <div>
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                Daily Lead Contact SLA
              </p>
              <p className="font-display text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {pulse.contacted} of {pulse.total} <span className="text-sm text-[var(--accent-gold)]">({pulse.pct}%)</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-gold-soft)] flex items-center justify-center text-[var(--accent-gold)] shrink-0">
              <PhoneCall className="w-4 h-4" />
            </div>
          </Link>

          <Link
            href="/listings"
            className="hv-card p-4 flex items-center justify-between gap-3 hover:border-[var(--accent-gold)]/45 transition-colors"
          >
            <div>
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                Active Deal Pipeline
              </p>
              <p className="font-display text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {formatINR(pulse.pipelineValue)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[var(--status-ok-bg)] flex items-center justify-center text-[var(--status-ok)] shrink-0">
              <IndianRupee className="w-4 h-4" />
            </div>
          </Link>

          <Link
            href="/exceptions?severity=Critical"
            className="hv-card p-4 flex items-center justify-between gap-3 hover:border-[var(--status-crit)]/45 transition-colors"
          >
            <div>
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                Critical Unresolved
              </p>
              <p className="font-display text-2xl font-semibold text-[var(--status-crit)] tabular-nums mt-0.5">
                {pulse.criticalCount} alerts
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[var(--status-crit-bg)] flex items-center justify-center text-[var(--status-crit)] shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </Link>

          <Link
            href="/reports"
            className="hv-card p-4 flex items-center justify-between gap-3 hover:border-[var(--accent-gold)]/45 transition-colors"
          >
            <div>
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                Next Daily Owner Report
              </p>
              <p className="font-display text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                07:30 PM <span className="text-xs font-sans text-[var(--text-muted)]">IST</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[var(--status-info-bg)] flex items-center justify-center text-[var(--status-info)] shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </Link>
        </div>

        {/* A. Owner Action List */}
        <OwnerActionList onOpenRecord={setDrilldown} />

        {/* B. Eight Dashboard Cards */}
        <DashboardCardsGrid onOpenDrilldown={setDrilldown} />

        {/* C. Animated Pipeline Funnel */}
        <PipelineFunnel onOpenStage={setDrilldown} />
      </div>

      <DrilldownDrawer payload={drilldown} onClose={() => setDrilldown(null)} />
    </AppShell>
  );
}
