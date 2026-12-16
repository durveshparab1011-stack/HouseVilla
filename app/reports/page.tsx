"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  RefreshCw,
  Server,
  Settings,
} from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { StatusBadge } from "@/components/ui/Primitives";
import { useCrmStore } from "@/store/useCrmStore";
import { HomevillaLogo } from "@/components/brand/HomevillaLogo";
import { formatINR, formatISTDateTime } from "@/lib/formatters";
import { isWithinDateFilter, selectScopedLeads } from "@/store/selectors";

export default function ReportsAndHealthPage() {
  const leads = useCrmStore((s) => s.leads);
  const events = useCrmStore((s) => s.events);
  const siteVisits = useCrmStore((s) => s.siteVisits);
  const postings = useCrmStore((s) => s.postings);
  const bookings = useCrmStore((s) => s.bookings);
  const employees = useCrmStore((s) => s.employees);
  const exceptions = useCrmStore((s) => s.exceptions);
  const reportDeliveries = useCrmStore((s) => s.reportDeliveries);
  const systemHealth = useCrmStore((s) => s.systemHealth);
  const reportSettings = useCrmStore((s) => s.reportSettings);
  const updateReportSettings = useCrmStore((s) => s.updateReportSettings);
  const retrySystemJob = useCrmStore((s) => s.retrySystemJob);
  const branchId = useCrmStore((s) => s.branchId);
  const dateFilter = useCrmStore((s) => s.dateFilter);
  const roleView = useCrmStore((s) => s.roleView);

  const [newRecipient, setNewRecipient] = useState("");

  const stats = useMemo(() => {
    const ctx = { branchId, dateFilter, roleView };
    const scopedLeads = selectScopedLeads(leads, ctx);
    const todayLeads = scopedLeads.filter((l) => isWithinDateFilter(l.createdAt, ctx));
    const contactedToday = todayLeads.filter((l) => Boolean(l.firstQualifyingActionAt)).length;
    const verifiedCalls = events.filter((e) => e.channel === "call" && e.verification === "System Verified").length;
    const manualCalls = events.filter((e) => e.channel === "call" && e.verification === "CRM Logged / Unverified").length;
    const completedVisits = siteVisits.filter((v) => v.status === "completed");
    const feedbackPending = completedVisits.filter((v) => v.feedbackStatus === "Pending").length;
    const missingProof = postings.filter((p) => p.proofStatus === "Proof Missing").length;
    const openCritical = exceptions.filter((e) => e.severity === "Critical" && e.status !== "Resolved" && e.status !== "Dismissed").length;
    const presentCount = employees.filter((e) => e.attendance.status === "Present" || e.attendance.status === "Field Work" || e.attendance.status === "Late").length;
    const failedHealth = systemHealth.filter((s) => s.status === "Failed").length;

    return {
      todayLeadsCount: todayLeads.length,
      contactedToday,
      verifiedCalls,
      manualCalls,
      completedVisitsCount: completedVisits.length,
      feedbackPending,
      missingProof,
      openCritical,
      presentCount,
      failedHealth,
      pipelineValue: bookings.reduce((s, b) => s + b.agreedPriceInr, 0),
    };
  }, [leads, events, siteVisits, postings, exceptions, employees, systemHealth, bookings, branchId, dateFilter, roleView]);

  const emailSections = [
    {
      title: "1. Business Pulse",
      summary: `${stats.contactedToday} of ${stats.todayLeadsCount} eligible leads contacted · Active booking pipeline ${formatINR(stats.pipelineValue)}`,
      href: "/",
    },
    {
      title: "2. Employee Scorecards",
      summary: `12 staff tracked across 5 roles · Volume and quality metrics separated · No payroll/commission logic`,
      href: "/scorecards",
    },
    {
      title: "3. Telecaller Detail",
      summary: `${stats.verifiedCalls} System Verified calls vs ${stats.manualCalls} CRM Logged / Unverified entries (1 spike flagged)`,
      href: "/telecallers",
    },
    {
      title: "4. Site-Visit Detail",
      summary: `${stats.completedVisitsCount} completed visits · ${stats.feedbackPending} feedback pending (never fabricated)`,
      href: "/site-visits",
    },
    {
      title: "5. Posting & Content",
      summary: `${postings.length} channel entries · ${stats.missingProof} Proof Missing · Portal Reach API: Not connected`,
      href: "/listings",
    },
    {
      title: "6. Exceptions",
      summary: `${stats.openCritical} Critical unresolved alerts · Auto-escalation timers active`,
      href: "/exceptions",
    },
    {
      title: "7. Staff Operations",
      summary: `${stats.presentCount} of ${employees.length} active/checked-in today · 1 lunch overrun (17 min)`,
      href: "/scorecards",
    },
    {
      title: "8. System Health",
      summary: `${stats.failedHealth} failed job(s) requiring attention · 7:30 PM scheduler active`,
      href: "#system-health",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Automated Server-Side Reporting & Infrastructure Truthfulness
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Daily Owner Report & System Health
          </h1>
        </div>

        {/* System Health Strip */}
        <section id="system-health" className="hv-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-[var(--accent-gold)]" />
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                System Health & Background Jobs
              </h2>
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              Never shows Healthy without a real successful execution
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {systemHealth.map((item) => (
              <div key={item.id} className="hv-card-inner p-3.5 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{item.name}</span>
                    <StatusBadge
                      label={item.status}
                      tone={
                        item.status === "Healthy"
                          ? "ok"
                          : item.status === "Warning"
                          ? "warn"
                          : "crit"
                      }
                    />
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Last success: {formatISTDateTime(item.lastSuccessAt)}
                  </p>
                  {item.nextRunAt && (
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Next run: {formatISTDateTime(item.nextRunAt)}
                    </p>
                  )}
                  {item.lastFailureReason && (
                    <p className="text-[11px] text-[var(--status-crit)] pt-0.5">
                      {item.lastFailureReason}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[var(--border-hairline)]">
                  <span className="text-[var(--text-muted)] tabular-nums">Queue: {item.queueDepth}</span>
                  {item.status !== "Healthy" && (
                    <button
                      type="button"
                      onClick={() => retrySystemJob(item.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--accent-gold)] hover:underline"
                    >
                      <RefreshCw className="w-3 h-3" /> Retry job
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Designed 7:30 PM Owner Email Preview + Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Email Preview (2 cols) */}
          <div className="lg:col-span-2 hv-card overflow-hidden">
            <div className="p-5 bg-[#070D19] text-[#F7F4EC] border-b border-[#D4AF37]/25 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <HomevillaLogo />
                <StatusBadge label="Scheduled Email Preview · 07:30 PM IST" tone="gold" />
              </div>
              <div className="text-xs text-[#94A3B8] space-y-1 pt-1">
                <p>
                  <strong className="text-[#F7F4EC]">Subject:</strong> Homevilla Realty — Daily Owner Control Report (16 Dec 2026)
                </p>
                <p>
                  <strong className="text-[#F7F4EC]">Window:</strong> 16 Dec 2026, 12:00 AM – 07:30 PM Asia/Kolkata ·{" "}
                  <strong className="text-[#F7F4EC]">Generated:</strong> 16 Dec 2026, 07:30 PM IST
                </p>
                <p className="text-[11px]">
                  <strong>Denominator & Exclusions:</strong> Active leads received in period; merged duplicates & archived test records excluded.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-3">
              {emailSections.map((sec) => (
                <div
                  key={sec.title}
                  className="hv-card-inner p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--text-primary)]">{sec.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">{sec.summary}</p>
                  </div>
                  <Link
                    href={sec.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold)] hover:underline shrink-0"
                  >
                    Drill down <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Report Settings & Delivery Log (1 col) */}
          <div className="space-y-6">
            <div className="hv-card p-5 space-y-3.5 text-xs">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[var(--accent-gold)]" />
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Report Schedule Settings
                </h2>
              </div>

              <div>
                <label className="block text-[var(--text-secondary)] mb-1">Daily Delivery Time (IST)</label>
                <input
                  type="time"
                  value={reportSettings.scheduleTimeIST}
                  onChange={(e) => updateReportSettings({ scheduleTimeIST: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] tabular-nums"
                />
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Daily 7:30 PM Report</span>
                  <input
                    type="checkbox"
                    checked={reportSettings.dailyEnabled}
                    onChange={(e) => updateReportSettings({ dailyEnabled: e.target.checked })}
                    className="accent-[#D4AF37]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Weekly Trend Digest</span>
                  <input
                    type="checkbox"
                    checked={reportSettings.weeklyEnabled}
                    onChange={(e) => updateReportSettings({ weeklyEnabled: e.target.checked })}
                    className="accent-[#D4AF37]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Monthly Director Pack</span>
                  <input
                    type="checkbox"
                    checked={reportSettings.monthlyEnabled}
                    onChange={(e) => updateReportSettings({ monthlyEnabled: e.target.checked })}
                    className="accent-[#D4AF37]"
                  />
                </label>
              </div>

              <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5">
                <p className="font-semibold text-[var(--text-primary)]">Authorised Recipients</p>
                {reportSettings.recipients.map((r) => (
                  <div key={r} className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                    <Mail className="w-3 h-3 text-[var(--accent-gold)]" />
                    <span className="truncate">{r}</span>
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newRecipient.trim()) return;
                    updateReportSettings({
                      recipients: [...reportSettings.recipients, newRecipient.trim()],
                    });
                    setNewRecipient("");
                  }}
                  className="flex gap-1.5 pt-1"
                >
                  <input
                    type="email"
                    value={newRecipient}
                    onChange={(e) => setNewRecipient(e.target.value)}
                    placeholder="Add recipient email..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg font-semibold bg-[var(--accent-gold)] text-[#070D19]"
                  >
                    Add
                  </button>
                </form>
              </div>

              <p className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
                Audit: Last updated by {reportSettings.lastUpdatedBy} ({formatISTDateTime(reportSettings.lastUpdatedAt)})
              </p>
            </div>

            {/* Delivery Log */}
            <div className="hv-card p-5 space-y-3 text-xs">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Delivery Log (Last 10 Runs)
              </h2>
              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {reportDeliveries.map((d) => (
                  <div key={d.id} className="hv-card-inner p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--text-primary)]">{d.id}</span>
                      <StatusBadge
                        label={d.status}
                        tone={d.status === "Delivered" ? "ok" : d.status === "Retried" ? "warn" : "crit"}
                      />
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {formatISTDateTime(d.scheduledAt)} · {d.recipientsCount} recipients
                    </p>
                    {d.failureReason && (
                      <p className="text-[11px] text-[var(--status-warn)]">{d.failureReason}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
