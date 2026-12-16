"use client";

import React, { useMemo, useState } from "react";
import { Building2, Clock, ExternalLink, Link2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { ModalDialog, StatusBadge } from "@/components/ui/Primitives";
import { FlatWalkthroughDrawer } from "@/components/listings/FlatWalkthroughDrawer";
import { useCrmStore } from "@/store/useCrmStore";
import { scopeByRoleAndBranch } from "@/store/selectors";
import { ProjectUnit, Property } from "@/data/types";
import { formatINR, formatISTDateTime } from "@/lib/formatters";

const CONNECTOR_STATUS = [
  { channel: "Homevilla Website (Houzez)", status: "API connected", tone: "ok" as const },
  { channel: "99acres", status: "Feed-import / Manual", tone: "info" as const },
  { channel: "Magicbricks", status: "Manual with proof", tone: "warn" as const },
  { channel: "Instagram & Facebook", status: "Manual with proof", tone: "warn" as const },
  { channel: "YouTube & WhatsApp Biz", status: "Manual with proof", tone: "warn" as const },
  { channel: "Portal Reach / Views API", status: "Not connected", tone: "muted" as const },
];

export default function ListingsAndInventoryPage() {
  const properties = useCrmStore((s) => s.properties);
  const postings = useCrmStore((s) => s.postings);
  const employees = useCrmStore((s) => s.employees);
  const branchId = useCrmStore((s) => s.branchId);
  const roleView = useCrmStore((s) => s.roleView);
  const snoozeZeroEnquiry = useCrmStore((s) => s.snoozeZeroEnquiry);
  const confirmPropertyPrice = useCrmStore((s) => s.confirmPropertyPrice);

  const [tab, setTab] = useState<"register" | "inventory" | "funnel">("register");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("PR-101");
  const [bhkFilter, setBhkFilter] = useState<string>("ALL");
  const [selectedUnit, setSelectedUnit] = useState<{ project: Property; unit: ProjectUnit } | null>(null);
  const [snoozeProp, setSnoozeProp] = useState<Property | null>(null);
  const [snoozeUntil, setSnoozeUntil] = useState("2026-12-23");
  const [snoozeReason, setSnoozeReason] = useState("");

  const scopedProps = useMemo(
    () => scopeByRoleAndBranch(properties, { branchId, dateFilter: "today", roleView }),
    [properties, branchId, roleView]
  );

  const scopedPostings = useMemo(() => {
    const ids = new Set(scopedProps.map((p) => p.id));
    return postings.filter((pst) => ids.has(pst.propertyId));
  }, [postings, scopedProps]);

  const projectsWithUnits = scopedProps.filter((p) => p.units.length > 0);
  const activeProject =
    projectsWithUnits.find((p) => p.id === selectedProjectId) ?? projectsWithUnits[0] ?? null;

  const filteredUnits = useMemo(() => {
    if (!activeProject) return [];
    return activeProject.units.filter((u) => bhkFilter === "ALL" || u.bhk === bhkFilter);
  }, [activeProject, bhkFilter]);

  const holdsExpiringToday = useMemo(() => {
    const list: { project: Property; unit: ProjectUnit }[] = [];
    for (const p of projectsWithUnits) {
      for (const u of p.units) {
        if (u.status === "hold" && u.holdExpiresAt?.startsWith("2026-12-16")) {
          list.push({ project: p, unit: u });
        }
      }
    }
    return list;
  }, [projectsWithUnits]);

  const empName = (id: string) => employees.find((e) => e.id === id)?.name ?? id;
  const propTitle = (id: string) => properties.find((p) => p.id === id)?.title ?? id;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Channel Accountability · Houzez · Tower/Floor Unit Grid
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Listings, Posting Proof & Inventory
          </h1>
        </div>

        {/* Honest Connector Status Strip */}
        <div className="hv-card p-4">
          <p className="text-xs font-semibold text-[var(--text-primary)] mb-2.5">
            Channel Connector Status (Honest Integration State)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {CONNECTOR_STATUS.map((c) => (
              <div key={c.channel} className="hv-card-inner px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-[var(--text-primary)] font-medium truncate">{c.channel}</span>
                <StatusBadge label={c.status} tone={c.tone} />
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "register", label: `Posting Register (${scopedPostings.length})` },
            { id: "inventory", label: `Unit Inventory Grid (${projectsWithUnits.length} projects)` },
            { id: "funnel", label: `Listing Funnel & Zero-Enquiry (${scopedProps.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                tab === t.id
                  ? "bg-[var(--accent-gold)] text-[#070D19] border-[var(--accent-gold)] font-semibold"
                  : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Posting Register */}
        {tab === "register" && (
          <>
            <div className="md:hidden space-y-2.5">
              {scopedPostings.slice(0, 24).map((p) => (
                <div key={p.id} className="hv-card p-3.5 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {propTitle(p.propertyId)}
                    </span>
                    <StatusBadge
                      label={p.proofStatus}
                      tone={
                        p.proofStatus === "Verified"
                          ? "ok"
                          : p.proofStatus === "Proof Missing"
                          ? "crit"
                          : "warn"
                      }
                    />
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {p.channel} · {empName(p.employeeId)} ({p.action})
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{formatISTDateTime(p.timestamp)}</span>
                    <StatusBadge
                      label={p.approvalStatus}
                      tone={
                        p.approvalStatus === "Approved"
                          ? "ok"
                          : p.approvalStatus === "Failed"
                          ? "crit"
                          : "warn"
                      }
                    />
                  </div>
                </div>
              ))}
            </div>

            <div tabIndex={0} role="region" aria-label="Posting register table" className="hidden md:block hv-card overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  <th className="py-3 px-4 font-semibold">Property</th>
                  <th className="py-3 px-4 font-semibold">Channel</th>
                  <th className="py-3 px-4 font-semibold">Employee & Action</th>
                  <th className="py-3 px-4 font-semibold">Evidence Label</th>
                  <th className="py-3 px-4 font-semibold">Status & URL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {scopedPostings.slice(0, 24).map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--bg-hover)]">
                    <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                      {propTitle(p.propertyId)}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">{p.channel}</td>
                    <td className="py-3 px-4">
                      <div>{empName(p.employeeId)} · {p.action}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {formatISTDateTime(p.timestamp)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        <StatusBadge
                          label={p.proofStatus}
                          tone={
                            p.proofStatus === "Verified"
                              ? "ok"
                              : p.proofStatus === "Proof Missing"
                              ? "crit"
                              : "warn"
                          }
                        />
                        {p.staleVerification && (
                          <StatusBadge label="Stale check" tone="warn" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          label={p.approvalStatus}
                          tone={
                            p.approvalStatus === "Approved"
                              ? "ok"
                              : p.approvalStatus === "Failed"
                              ? "crit"
                              : "warn"
                          }
                        />
                        {p.liveUrl ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-gold)]">
                            <Link2 className="w-3 h-3" /> Live URL
                          </span>
                        ) : (
                          <span className="text-[11px] text-[var(--status-crit)]">No URL</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}

        {/* Tab 2: Compact Tower/Floor Unit Inventory Grid */}
        {tab === "inventory" && (
          <div className="space-y-4">
            {holdsExpiringToday.length > 0 && (
              <div className="hv-card p-3.5 border-[var(--status-warn)]/40 bg-[var(--status-warn-bg)] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[var(--status-warn)]" />
                  Holds Expiring Today ({holdsExpiringToday.length} internal holds):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {holdsExpiringToday.slice(0, 5).map(({ project, unit }) => (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => setSelectedUnit({ project, unit })}
                      className="px-2 py-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] font-medium hover:border-[var(--accent-gold)]"
                    >
                      {project.title.split("—")[0].trim()} · {unit.unitNumber}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="hv-card p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Select project"
                    value={activeProject?.id ?? ""}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="h-9 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs font-medium"
                  >
                    {projectsWithUnits.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.city})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter BHK"
                    value={bhkFilter}
                    onChange={(e) => setBhkFilter(e.target.value)}
                    className="h-9 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs"
                  >
                    <option value="ALL">All Configurations</option>
                    <option value="1 BHK">1 BHK</option>
                    <option value="2 BHK">2 BHK</option>
                    <option value="3 BHK">3 BHK</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <StatusBadge label="Available" tone="ok" />
                  <StatusBadge label="Internal Hold" tone="warn" />
                  <StatusBadge label="Booked" tone="info" />
                  <StatusBadge label="Sold" tone="muted" />
                </div>
              </div>

              {activeProject && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                  {filteredUnits.map((u) => {
                    const tone =
                      u.status === "available"
                        ? "border-[var(--status-ok)]/40 bg-[var(--status-ok-bg)]"
                        : u.status === "hold"
                        ? "border-[var(--status-warn)]/45 bg-[var(--status-warn-bg)]"
                        : u.status === "booked"
                        ? "border-[var(--status-info)]/45 bg-[var(--status-info-bg)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-elevated)] opacity-70";
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setSelectedUnit({ project: activeProject, unit: u })}
                        className={`p-2.5 rounded-xl border text-left transition hover:scale-[1.02] ${tone}`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                          <span>{u.unitNumber}</span>
                          <span className="text-[10px] uppercase">{u.status}</span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          {u.bhk} · {u.areaSqFt} sf
                        </p>
                        <p className="text-[11px] font-medium tabular-nums text-[var(--text-primary)]">
                          {formatINR(u.priceInr)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Property Funnel & Zero-Enquiry Flags */}
        {tab === "funnel" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scopedProps.slice(0, 12).map((prop) => {
              const propPosts = scopedPostings.filter((p) => p.propertyId === prop.id);
              const enq = prop.zeroEnquiryDays >= 30 ? 0 : propPosts.reduce((s, p) => s + p.enquiriesCount, 0);
              const vis = prop.zeroEnquiryDays >= 30 ? 0 : propPosts.reduce((s, p) => s + p.visitsCount, 0);
              const bkg = prop.zeroEnquiryDays >= 30 ? 0 : propPosts.reduce((s, p) => s + p.bookingsCount, 0);
              const isZeroFlag = prop.zeroEnquiryDays >= 30 && !prop.zeroEnquirySnoozedUntil;

              return (
                <div key={prop.id} className="hv-card overflow-hidden flex flex-col justify-between">
                  <div>
                    {/* Generated SVG Gradient Property Thumbnail (never broken) */}
                    <div
                      className="h-24 p-3.5 flex flex-col justify-between"
                      style={{
                        background: `linear-gradient(135deg, ${prop.thumbnailPalette[0]} 0%, ${prop.thumbnailPalette[1]} 100%)`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-black/45 text-white">
                          {prop.type} · {prop.id}
                        </span>
                        {isZeroFlag && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EF4444] text-white">
                            0 Enquiries · {prop.zeroEnquiryDays}d
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-white truncate">{prop.locality}, {prop.city}</p>
                    </div>

                    <div className="p-4 space-y-2">
                      <h3 className="font-semibold text-sm text-[var(--text-primary)] truncate">
                        {prop.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                        {formatINR(prop.priceInr)} · {prop.bhkOptions.join(", ")} · {prop.areaSqFt} sq.ft.
                      </p>

                      <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs tabular-nums">
                        <div className="hv-card-inner p-2">
                          <p className="text-[10px] text-[var(--text-muted)]">Enquiries</p>
                          <p className="font-semibold">{enq}</p>
                        </div>
                        <div className="hv-card-inner p-2">
                          <p className="text-[10px] text-[var(--text-muted)]">Visits</p>
                          <p className="font-semibold">{vis}</p>
                        </div>
                        <div className="hv-card-inner p-2">
                          <p className="text-[10px] text-[var(--text-muted)]">Bookings</p>
                          <p className="font-semibold text-[var(--accent-gold)]">{bkg}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 flex items-center justify-between gap-2 text-xs">
                    {isZeroFlag ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSnoozeProp(prop);
                          setSnoozeReason("");
                        }}
                        className="w-full py-1.5 rounded-xl font-medium bg-[var(--status-warn-bg)] text-[var(--status-warn)] hover:brightness-110"
                      >
                        Snooze Zero-Enquiry Flag
                      </button>
                    ) : prop.zeroEnquirySnoozedUntil ? (
                      <StatusBadge label={`Snoozed until ${prop.zeroEnquirySnoozedUntil}`} tone="muted" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => confirmPropertyPrice(prop.id)}
                        className="w-full py-1.5 rounded-xl font-medium border border-[var(--border-strong)] hover:border-[var(--accent-gold)]/50 text-[var(--text-secondary)]"
                      >
                        Confirm Price ({prop.priceOutdatedDays}d ago)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Flat Overview & Virtual Walkthrough Drawer */}
      <FlatWalkthroughDrawer
        open={Boolean(selectedUnit)}
        onClose={() => setSelectedUnit(null)}
        project={selectedUnit?.project ?? null}
        unit={selectedUnit?.unit ?? null}
      />

      {/* Snooze Zero-Enquiry Modal */}
      <ModalDialog
        open={Boolean(snoozeProp)}
        onClose={() => setSnoozeProp(null)}
        title="Snooze Zero-Enquiry Flag"
        subtitle={snoozeProp?.title}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!snoozeProp || !snoozeReason.trim()) return;
            snoozeZeroEnquiry(snoozeProp.id, snoozeUntil, snoozeReason.trim());
            setSnoozeProp(null);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">Snooze until *</label>
            <input
              type="date"
              required
              value={snoozeUntil}
              onChange={(e) => setSnoozeUntil(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-secondary)] mb-1">Reason *</label>
            <textarea
              required
              rows={3}
              value={snoozeReason}
              onChange={(e) => setSnoozeReason(e.target.value)}
              placeholder="e.g., Price revision requested from seller; relaunching on 99acres next week"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSnoozeProp(null)}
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
    </AppShell>
  );
}
