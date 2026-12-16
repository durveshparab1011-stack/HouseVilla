"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { useCrmStore } from "@/store/useCrmStore";
import { PIPELINE_STAGES, selectScopedLeads } from "@/store/selectors";
import { DrilldownPayload } from "./DrilldownDrawer";

export function PipelineFunnel({
  onOpenStage,
}: {
  onOpenStage: (payload: DrilldownPayload) => void;
}) {
  const leads = useCrmStore((s) => s.leads);
  const branchId = useCrmStore((s) => s.branchId);
  const dateFilter = useCrmStore((s) => s.dateFilter);
  const roleView = useCrmStore((s) => s.roleView);

  const stageRows = useMemo(() => {
    const scoped = selectScopedLeads(leads, { branchId, dateFilter, roleView });
    const maxCount = Math.max(
      1,
      ...PIPELINE_STAGES.map((st) => scoped.filter((l) => l.stage === st).length)
    );

    return PIPELINE_STAGES.map((stage, idx) => {
      const stageLeads = scoped.filter((l) => l.stage === stage);
      const prevCount =
        idx === 0
          ? stageLeads.length
          : scoped.filter((l) => l.stage === PIPELINE_STAGES[idx - 1]).length;
      const convPct =
        idx === 0
          ? 100
          : prevCount > 0
          ? Math.round((stageLeads.length / prevCount) * 100)
          : 0;
      const avgAge =
        stageLeads.length > 0
          ? (
              stageLeads.reduce((s, l) => s + l.daysInStage, 0) / stageLeads.length
            ).toFixed(1)
          : "0";
      const ageingWarn = Number(avgAge) >= 5;

      return {
        stage,
        leads: stageLeads,
        count: stageLeads.length,
        widthPct: Math.max(14, Math.round((stageLeads.length / maxCount) * 100)),
        convPct,
        avgAge,
        ageingWarn,
      };
    });
  }, [leads, branchId, dateFilter, roleView]);

  return (
    <section aria-label="Pipeline Funnel" className="hv-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Revenue Pipeline Funnel
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Click any stage to inspect exact leads · Stage ageing highlights bottlenecks (&ge;5 days)
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {stageRows.map((row, idx) => (
          <button
            key={row.stage}
            type="button"
            onClick={() =>
              onOpenStage({
                kind: "card",
                title: `Pipeline Stage: ${row.stage}`,
                subtitle: `${row.count} leads · Avg ${row.avgAge}d in stage`,
                drilldownType: "leads",
                recordIds: row.leads.map((l) => l.id),
              })
            }
            className="w-full text-left group rounded-xl p-2.5 hover:bg-[var(--bg-hover)] transition-colors"
          >
            <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] transition-colors">
                  {row.stage}
                </span>
                {idx > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] tabular-nums">
                    <ArrowRight className="w-3 h-3" /> {row.convPct}% step conv
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0 tabular-nums">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] ${
                    row.ageingWarn
                      ? "text-[var(--status-warn)] font-semibold"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  <Clock className="w-3 h-3" /> {row.avgAge}d avg
                </span>
                <span className="font-semibold text-[var(--text-primary)] min-w-[28px] text-right">
                  {row.count}
                </span>
              </div>
            </div>

            <div className="h-2.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${row.widthPct}%` }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="h-full rounded-full"
                style={{
                  background: row.ageingWarn
                    ? "linear-gradient(90deg, #F59E0B 0%, #D4AF37 100%)"
                    : "linear-gradient(90deg, #D4AF37 0%, #F3D58D 100%)",
                }}
              />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
