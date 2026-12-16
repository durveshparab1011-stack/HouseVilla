"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { useCrmStore } from "@/store/useCrmStore";

interface TourStep {
  title: string;
  route: string;
  description: string;
  highlightTip: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "1. Owner Control Room",
    route: "/",
    description:
      "\"Everything that needs you today.\" The Owner Action List sits at the top, followed by 8 reconciled KPI cards and the animated pipeline funnel.",
    highlightTip: "Notice the IST freshness stamp, branch filter, and drag-to-reorder cards.",
  },
  {
    title: "2. Decision Queue: Snooze & Reassign",
    route: "/",
    description:
      "In the Owner Action List, expand any category and click Snooze (requires date + reason) or Reassign (requires employee + reason). Every count updates immediately with Undo.",
    highlightTip: "Try snoozing an uncontacted lead or reassigning a visit row.",
  },
  {
    title: "3. Exact Count-to-List Drill-Down",
    route: "/",
    description:
      "Click any of the 8 dashboard cards or a pipeline funnel stage to open the exact records behind that number. Every card count equals its drill-down list length.",
    highlightTip: "Click 'Lead Intake & Response' or 'Site-Visit Operations' to verify 1:1 counts.",
  },
  {
    title: "4. Exception Queue Lifecycle",
    route: "/exceptions",
    description:
      "Open an exception to inspect its deterministic rule, evidence, and auto-escalation timer. Acknowledge, Assign, then Resolve with a mandatory note.",
    highlightTip: "Acknowledging is distinct from resolving; Dismiss requires False positive / Not applicable.",
  },
  {
    title: "5. Telecaller Evidence View",
    route: "/telecallers",
    description:
      "Compare System Verified calls against CRM Logged / Unverified entries side by side. Notice Rohan Deshmukh's manual-log spike flagged as a review prompt.",
    highlightTip: "Manual logs are never promoted to provider-confirmed connected calls.",
  },
  {
    title: "6. Site-Visit Monitoring",
    route: "/site-visits",
    description:
      "Inspect an agent's visits next to outcomes and customer feedback. Vikram Nair has 14 visits with pending feedback — proving visit count alone is never rewarded.",
    highlightTip: "Missing feedback remains Pending/Expired — never a fabricated star rating.",
  },
  {
    title: "7. Role-Scoped Access ('View as')",
    route: "/",
    description:
      "Use the 'View as' switcher in the top bar to switch to Branch Manager, then Telecaller. Notice how records scope down, phones mask, and Brokerage Claims lock.",
    highlightTip: "Switch back to Owner when ready to view the full consolidated control room.",
  },
  {
    title: "8. 7:30 PM Daily Owner Report & System Health",
    route: "/reports",
    description:
      "Finish on the designed 7:30 PM Asia/Kolkata daily owner email preview, delivery log (including retried/failed runs), and live System Health strip.",
    highlightTip: "Every section links directly back to the underlying CRM drill-down.",
  },
];

export function DemoTourOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const active = useCrmStore((s) => s.demoTourActive);
  const stepIndex = useCrmStore((s) => s.demoStepIndex);
  const setStepIndex = useCrmStore((s) => s.setDemoStepIndex);
  const stop = useCrmStore((s) => s.stopDemoTour);

  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];

  useEffect(() => {
    if (!active) return;
    if (pathname !== step.route) {
      router.push(step.route);
    }
  }, [active, step.route, pathname, router]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") stop();
      if (e.key === "ArrowRight" && stepIndex < TOUR_STEPS.length - 1) {
        setStepIndex(stepIndex + 1);
      }
      if (e.key === "ArrowLeft" && stepIndex > 0) {
        setStepIndex(stepIndex - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, stepIndex, setStepIndex, stop]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg hv-card p-4 border-[var(--accent-gold)]/50"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-[var(--accent-gold)]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Guided Demo · Step {stepIndex + 1} of {TOUR_STEPS.length}
              </span>
            </div>
            <button
              type="button"
              onClick={stop}
              aria-label="Exit demo tour"
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mt-1.5">
            {step.title}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            {step.description}
          </p>
          <p className="text-[11px] text-[var(--accent-gold)] mt-2 bg-[var(--accent-gold-soft)] px-2.5 py-1.5 rounded-lg">
            Tip: {step.highlightTip}
          </p>

          <div className="flex items-center justify-between mt-3.5 pt-2.5 border-t border-[var(--border-hairline)]">
            <div className="flex gap-1">
              {TOUR_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to step ${idx + 1}`}
                  onClick={() => setStepIndex(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === stepIndex
                      ? "w-5 bg-[var(--accent-gold)]"
                      : "w-1.5 bg-[var(--border-strong)]"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex(stepIndex - 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-[var(--border-strong)] text-[var(--text-secondary)] disabled:opacity-40 hover:text-[var(--text-primary)]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Back
              </button>
              {stepIndex < TOUR_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIndex(stepIndex + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-[var(--accent-gold)] text-[#070D19] hover:brightness-110"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-[var(--status-ok)] text-white hover:brightness-110"
                >
                  Finish
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
