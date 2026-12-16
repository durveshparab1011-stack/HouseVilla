"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  LayoutDashboard,
  AlertTriangle,
  FileBarChart2,
  User,
  Building2,
  Users,
  X,
  ArrowRight,
} from "lucide-react";
import { useCrmStore } from "@/store/useCrmStore";
import { getRoleScope } from "@/store/selectors";
import { formatINR, formatPhoneIN } from "@/lib/formatters";

export function CommandPalette() {
  const router = useRouter();
  const open = useCrmStore((s) => s.commandPaletteOpen);
  const setOpen = useCrmStore((s) => s.setCommandPaletteOpen);
  const leads = useCrmStore((s) => s.leads);
  const properties = useCrmStore((s) => s.properties);
  const employees = useCrmStore((s) => s.employees);
  const exceptions = useCrmStore((s) => s.exceptions);
  const roleView = useCrmStore((s) => s.roleView);

  const [query, setQuery] = useState("");
  const scope = getRoleScope(roleView);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const matchedLeads = leads
      .filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q) ||
          l.qualification.area.toLowerCase().includes(q) ||
          l.phone.includes(q)
      )
      .slice(0, 4);

    const matchedProps = properties
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedEmps = employees
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.roleLabel.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedExceptions = exceptions
      .filter(
        (ex) =>
          ex.id.toLowerCase().includes(q) ||
          ex.typeLabel.toLowerCase().includes(q) ||
          ex.recordLabel.toLowerCase().includes(q)
      )
      .slice(0, 4);

    return { matchedLeads, matchedProps, matchedEmps, matchedExceptions };
  }, [query, leads, properties, employees, exceptions]);

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="relative z-10 w-full max-w-xl hv-card overflow-hidden border-[var(--accent-gold)]/35"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-hairline)]">
              <Search className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search leads, properties, employees, exceptions, or jump to..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {!results ? (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Quick Actions
                  </p>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => navigate("/")}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <LayoutDashboard className="w-4 h-4 text-[var(--accent-gold)]" />
                        Open Control Room
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/exceptions?severity=Critical")}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-[var(--status-crit)]" />
                        Show critical exceptions
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/reports")}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <FileBarChart2 className="w-4 h-4 text-[var(--status-info)]" />
                        Open today&apos;s 7:30 PM owner report
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {results.matchedLeads.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Leads ({results.matchedLeads.length})
                      </p>
                      {results.matchedLeads.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => navigate(`/telecallers?lead=${l.id}`)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-[var(--bg-hover)]"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <User className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                            <span className="font-medium text-[var(--text-primary)] truncate">
                              {l.name}
                            </span>
                            <span className="text-[var(--text-muted)]">{l.id}</span>
                          </span>
                          <span className="text-[var(--text-secondary)] tabular-nums shrink-0">
                            {formatPhoneIN(l.phone, scope.canMaskPhones)} · {l.stage}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.matchedProps.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Properties & Projects ({results.matchedProps.length})
                      </p>
                      {results.matchedProps.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => navigate(`/listings?property=${p.id}`)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-[var(--bg-hover)]"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Building2 className="w-3.5 h-3.5 text-[var(--status-info)] shrink-0" />
                            <span className="font-medium text-[var(--text-primary)] truncate">
                              {p.title}
                            </span>
                          </span>
                          <span className="text-[var(--text-secondary)] tabular-nums shrink-0">
                            {formatINR(p.priceInr)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.matchedEmps.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Employees ({results.matchedEmps.length})
                      </p>
                      {results.matchedEmps.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => navigate(`/scorecards?employee=${e.id}`)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-[var(--bg-hover)]"
                        >
                          <span className="flex items-center gap-2">
                            <Users className="w-3.5 h-3.5 text-[var(--status-ok)]" />
                            <span className="font-medium text-[var(--text-primary)]">{e.name}</span>
                          </span>
                          <span className="text-[var(--text-secondary)]">{e.roleLabel}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.matchedExceptions.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Exceptions ({results.matchedExceptions.length})
                      </p>
                      {results.matchedExceptions.map((ex) => (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => navigate(`/exceptions?id=${ex.id}`)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-[var(--bg-hover)]"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <AlertTriangle className="w-3.5 h-3.5 text-[var(--status-crit)] shrink-0" />
                            <span className="font-medium text-[var(--text-primary)] truncate">
                              {ex.id} · {ex.typeLabel}
                            </span>
                          </span>
                          <span className="text-[var(--text-secondary)] shrink-0">{ex.severity}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.matchedLeads.length === 0 &&
                    results.matchedProps.length === 0 &&
                    results.matchedEmps.length === 0 &&
                    results.matchedExceptions.length === 0 && (
                      <p className="text-center py-6 text-xs text-[var(--text-muted)]">
                        No matching records for &ldquo;{query}&rdquo;
                      </p>
                    )}
                </>
              )}
            </div>
            <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>Press Esc to close</span>
              <span>Cmd/Ctrl + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
