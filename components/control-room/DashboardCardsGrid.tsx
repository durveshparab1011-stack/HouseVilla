"use client";

import React, { useMemo } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ResponsiveContainer, AreaChart, Area } from "recharts";
import { GripVertical, Pin, ArrowUpRight, TrendingUp, TrendingDown } from "lucide-react";
import { useCrmStore } from "@/store/useCrmStore";
import { DashboardCardSummary, selectDashboardCards } from "@/store/selectors";
import { CountUpNumber } from "@/components/ui/Primitives";
import { DrilldownPayload } from "./DrilldownDrawer";
import { cn } from "@/lib/formatters";

function SortableDashboardCard({
  card,
  pinned,
  compact,
  onPin,
  onOpen,
}: {
  card: DashboardCardSummary;
  pinned: boolean;
  compact: boolean;
  onPin: () => void;
  onOpen: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const sparkData = card.sparkline.map((v, idx) => ({ idx, v }));
  const isPositive = card.trendPct >= 0;
  const trendGood = isPositive ? card.trendUpIsGood : !card.trendUpIsGood;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "hv-card flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent-gold)]/40",
        compact ? "p-3.5" : "p-5",
        pinned && "ring-1 ring-[var(--accent-gold)]/55",
        isDragging && "opacity-75 scale-[1.02] z-20"
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              {...attributes}
              {...listeners}
              aria-label={`Reorder ${card.title}`}
              className="p-1 -ml-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-grab active:cursor-grabbing"
            >
              <GripVertical className="w-3.5 h-3.5" />
            </button>
            <h3 className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
              {card.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onPin}
            aria-label={pinned ? `Unpin ${card.title}` : `Pin ${card.title}`}
            className={cn(
              "p-1 rounded-md transition-colors",
              pinned
                ? "text-[var(--accent-gold)] bg-[var(--accent-gold-soft)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            <Pin className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <CountUpNumber
                value={card.primaryCount}
                className="font-display text-3xl font-semibold text-[var(--text-primary)] leading-none"
              />
              {card.trendPct !== 0 && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums",
                    trendGood ? "text-[var(--status-ok)]" : "text-[var(--status-warn)]"
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {isPositive ? `+${card.trendPct}%` : `${card.trendPct}%`}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">{card.primaryLabel}</p>
          </div>

          <div className="w-20 h-10 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData}>
                <defs>
                  <linearGradient id={`grad-${card.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="#D4AF37"
                  strokeWidth={1.6}
                  fill={`url(#grad-${card.id})`}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {!compact && (
          <div className="mt-3.5 pt-3 border-t border-[var(--border-hairline)] space-y-1.5">
            {card.breakdown.map((b) => (
              <div key={b.label} className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">{b.label}</span>
                <span
                  className={cn(
                    "font-semibold tabular-nums",
                    b.tone === "crit"
                      ? "text-[var(--status-crit)]"
                      : b.tone === "warn"
                      ? "text-[var(--status-warn)]"
                      : b.tone === "ok"
                      ? "text-[var(--status-ok)]"
                      : "text-[var(--text-muted)]"
                  )}
                >
                  {b.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="mt-3.5 w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--accent-gold-soft)] text-xs font-medium text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors"
      >
        <span>Open {card.primaryCount} records</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function DashboardCardsGrid({
  onOpenDrilldown,
}: {
  onOpenDrilldown: (payload: DrilldownPayload) => void;
}) {
  const leads = useCrmStore((s) => s.leads);
  const events = useCrmStore((s) => s.events);
  const siteVisits = useCrmStore((s) => s.siteVisits);
  const postings = useCrmStore((s) => s.postings);
  const bookings = useCrmStore((s) => s.bookings);
  const employees = useCrmStore((s) => s.employees);
  const exceptions = useCrmStore((s) => s.exceptions);
  const systemHealth = useCrmStore((s) => s.systemHealth);
  const properties = useCrmStore((s) => s.properties);

  const branchId = useCrmStore((s) => s.branchId);
  const dateFilter = useCrmStore((s) => s.dateFilter);
  const roleView = useCrmStore((s) => s.roleView);
  const viewMode = useCrmStore((s) => s.viewMode);
  const cardOrder = useCrmStore((s) => s.cardOrder);
  const pinnedCards = useCrmStore((s) => s.pinnedCards);
  const setCardOrder = useCrmStore((s) => s.setCardOrder);
  const togglePinCard = useCrmStore((s) => s.togglePinCard);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const rawCards = useMemo(
    () =>
      selectDashboardCards({
        leads,
        events,
        siteVisits,
        postings,
        bookings,
        employees,
        exceptions,
        systemHealth,
        properties,
        ctx: { branchId, dateFilter, roleView },
      }),
    [
      leads,
      events,
      siteVisits,
      postings,
      bookings,
      employees,
      exceptions,
      systemHealth,
      properties,
      branchId,
      dateFilter,
      roleView,
    ]
  );

  const orderedCards = useMemo(() => {
    const map = new Map(rawCards.map((c) => [c.id, c]));
    const pinnedSet = new Set(pinnedCards);
    const ordered = cardOrder.map((id) => map.get(id)).filter(Boolean) as DashboardCardSummary[];
    return [
      ...ordered.filter((c) => pinnedSet.has(c.id)),
      ...ordered.filter((c) => !pinnedSet.has(c.id)),
    ];
  }, [rawCards, cardOrder, pinnedCards]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = cardOrder.indexOf(String(active.id));
    const newIdx = cardOrder.indexOf(String(over.id));
    if (oldIdx !== -1 && newIdx !== -1) {
      setCardOrder(arrayMove(cardOrder, oldIdx, newIdx));
    }
  };

  return (
    <section aria-label="Control Room KPI Cards" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Operational Pulse
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Drag grip to reorder · Pin key cards · Every count reconciles 1:1 with its drill-down
          </p>
        </div>
      </div>

      <DndContext id="hv-dashboard-dnd" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={orderedCards.map((c) => c.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {orderedCards.map((card) => (
              <SortableDashboardCard
                key={card.id}
                card={card}
                pinned={pinnedCards.includes(card.id)}
                compact={viewMode === "compact"}
                onPin={() => togglePinCard(card.id)}
                onOpen={() =>
                  onOpenDrilldown({
                    kind: "card",
                    title: card.title,
                    subtitle: card.primaryLabel,
                    drilldownType: card.drilldownType,
                    recordIds: card.recordIds,
                  })
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </section>
  );
}
