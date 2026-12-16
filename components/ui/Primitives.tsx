"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, RotateCcw } from "lucide-react";
import { cn } from "@/lib/formatters";
import { useCrmStore } from "@/store/useCrmStore";

export function CountUpNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 380;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span className={cn("tabular-nums", className)}>{display}</span>;
}

export type BadgeTone = "ok" | "warn" | "crit" | "info" | "muted" | "gold";

const TONE_CLASSES: Record<BadgeTone, string> = {
  ok: "text-[var(--status-ok)] bg-[var(--status-ok-bg)] border-[var(--status-ok)]/25",
  warn: "text-[var(--status-warn)] bg-[var(--status-warn-bg)] border-[var(--status-warn)]/25",
  crit: "text-[var(--status-crit)] bg-[var(--status-crit-bg)] border-[var(--status-crit)]/25",
  info: "text-[var(--status-info)] bg-[var(--status-info-bg)] border-[var(--status-info)]/25",
  muted: "text-[var(--status-muted)] bg-[var(--status-muted-bg)] border-[var(--border-strong)]",
  gold: "text-[var(--accent-gold)] bg-[var(--accent-gold-soft)] border-[var(--accent-gold)]/30",
};

export function StatusBadge({
  label,
  tone = "muted",
  className,
}: {
  label: string;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-normal sm:whitespace-nowrap text-left max-w-full leading-snug",
        TONE_CLASSES[tone],
        className
      )}
    >
      {label}
    </span>
  );
}

export function SideDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  widthClass = "max-w-[560px]",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  widthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className={cn(
              "relative z-10 w-full h-full flex flex-col bg-[var(--bg-surface)] border-l border-[var(--border-hairline)]",
              widthClass
            )}
            style={{ boxShadow: "var(--shadow-drawer)" }}
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--border-hairline)]">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-md hv-card p-5"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ToastContainer() {
  const toasts = useCrmStore((s) => s.toasts);
  const dismissToast = useCrmStore((s) => s.dismissToast);
  const undoLastAction = useCrmStore((s) => s.undoLastAction);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="pointer-events-auto hv-card px-4 py-3 flex items-start justify-between gap-3 border-[var(--accent-gold)]/35"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                {t.title}
              </p>
              {t.description && (
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                  {t.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {t.canUndo && (
                <button
                  type="button"
                  onClick={() => {
                    undoLastAction();
                    dismissToast(t.id);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] hover:brightness-110 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-24 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]" />
    </div>
  );
}
