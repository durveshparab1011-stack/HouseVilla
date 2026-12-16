"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  Play,
  Pause,
  Share2,
  Sparkles,
  Sun,
  Box,
} from "lucide-react";
import { ThreeFlatWalkover, getLayoutVariant } from "./ThreeFlatWalkover";
import { ProjectUnit, Property } from "@/data/types";
import { SideDrawer, StatusBadge } from "@/components/ui/Primitives";
import { formatINR, formatISTDateTime } from "@/lib/formatters";
import { useCrmStore } from "@/store/useCrmStore";
import { cn } from "@/lib/formatters";

interface RoomStop {
  id: string;
  name: string;
  dimensions: string;
  areaSqFt: number;
  finish: string;
  highlight: string;
  talkingPoint: string;
  rect: { x: number; y: number; w: number; h: number };
  accentGradient: [string, string];
}

function getFloorPlanRooms(bhk: string, locality: string): RoomStop[] {
  if (bhk.includes("1")) {
    return [
      {
        id: "living",
        name: "Living & Dining",
        dimensions: "15'0\" × 10'6\"",
        areaSqFt: 158,
        finish: "Large-format vitrified marble-finish flooring",
        highlight: `Full-height sliding glass opening to ${locality} skyline`,
        talkingPoint: "Dedicated dining nook comfortably seats 4 without crowding the sofa zone.",
        rect: { x: 16, y: 16, w: 170, h: 118 },
        accentGradient: ["#122742", "#C99A3B"],
      },
      {
        id: "balcony",
        name: "Private Balcony",
        dimensions: "10'0\" × 4'6\"",
        areaSqFt: 45,
        finish: "Anti-skid wooden-plank deck with toughened glass railing",
        highlight: "Unobstructed morning light & cross-ventilation",
        talkingPoint: "Wide enough for a two-seater coffee table and planter ledge.",
        rect: { x: 16, y: 138, w: 170, h: 46 },
        accentGradient: ["#0E2A38", "#38BDF8"],
      },
      {
        id: "kitchen",
        name: "Modular Kitchen",
        dimensions: "9'6\" × 7'4\"",
        areaSqFt: 70,
        finish: "Quartz countertop, soft-close cabinetry & dry utility",
        highlight: "Parallel counter layout with piped gas provision",
        talkingPoint: "Separate dry balcony keeps washing machine & utilities out of sight.",
        rect: { x: 192, y: 16, w: 112, h: 78 },
        accentGradient: ["#1C2538", "#D4AF37"],
      },
      {
        id: "master",
        name: "Master Bedroom",
        dimensions: "12'0\" × 10'6\"",
        areaSqFt: 126,
        finish: "Laminated wooden flooring & recessed wardrobe niche",
        highlight: "Fits king-size bed + full-height 3-door wardrobe",
        talkingPoint: "Corner window brings in soft natural daylight all afternoon.",
        rect: { x: 192, y: 100, w: 112, h: 84 },
        accentGradient: ["#162238", "#B88E30"],
      },
    ];
  }

  if (bhk.includes("3")) {
    return [
      {
        id: "living",
        name: "Grand Living & Dining",
        dimensions: "21'0\" × 12'6\"",
        areaSqFt: 262,
        finish: "Imported Italian-finish vitrified slabs, 10'6\" clear ceiling",
        highlight: `Expansive L-shaped living overlooking ${locality}`,
        talkingPoint: "Accommodates an 8-seater dining table plus formal lounge effortlessly.",
        rect: { x: 16, y: 16, w: 158, h: 120 },
        accentGradient: ["#122742", "#D4AF37"],
      },
      {
        id: "deck",
        name: "Panoramic Sundeck",
        dimensions: "14'0\" × 5'6\"",
        areaSqFt: 77,
        finish: "Anti-skid stone deck with laminated safety glass",
        highlight: "East-facing sunrise deck with zero neighbouring obstruction",
        talkingPoint: "Ideal outdoor lounge for evening tea or weekend entertaining.",
        rect: { x: 16, y: 140, w: 158, h: 44 },
        accentGradient: ["#0D2430", "#38BDF8"],
      },
      {
        id: "kitchen",
        name: "Chef's Kitchen + Utility",
        dimensions: "11'6\" × 8'6\"",
        areaSqFt: 98,
        finish: "Double-platform granite/quartz, chimney duct & utility yard",
        highlight: "Dedicated servant/utility entry & wet-dry separation",
        talkingPoint: "Large fridge & dishwasher alcove pre-plumbed.",
        rect: { x: 180, y: 16, w: 124, h: 66 },
        accentGradient: ["#1E293B", "#C89D3B"],
      },
      {
        id: "master",
        name: "Master Suite + En-suite",
        dimensions: "14'6\" × 11'6\"",
        areaSqFt: 167,
        finish: "Engineered oak-tone flooring & walk-in wardrobe bay",
        highlight: "Attached 4-fixture bath with glass shower partition",
        talkingPoint: "Zero shared walls with neighbouring flats for complete privacy.",
        rect: { x: 180, y: 86, w: 124, h: 98 },
        accentGradient: ["#192338", "#E2BE67"],
      },
      {
        id: "bed2",
        name: "Bedroom 2 (Kids / Study)",
        dimensions: "11'6\" × 10'0\"",
        areaSqFt: 115,
        finish: "Matte vitrified tiles with study desk & AC ledge",
        highlight: "Direct access to common designer bath",
        talkingPoint: "Easily converts between a full bedroom and WFH executive office.",
        rect: { x: 16, y: 190, w: 142, h: 74 },
        accentGradient: ["#132238", "#94A3B8"],
      },
      {
        id: "bed3",
        name: "Bedroom 3 (Guest Suite)",
        dimensions: "12'0\" × 10'0\"",
        areaSqFt: 120,
        finish: "Premium vitrified flooring with attached powder/bath",
        highlight: "Ideal for visiting parents with step-free doorway",
        talkingPoint: "Wide 3-panel window keeps the room airy throughout the day.",
        rect: { x: 164, y: 190, w: 140, h: 74 },
        accentGradient: ["#102338", "#D4AF37"],
      },
    ];
  }

  // Default: 2 BHK
  return [
    {
      id: "living",
      name: "Living & Dining Lounge",
      dimensions: "18'6\" × 11'0\"",
      areaSqFt: 204,
      finish: "Glossy Italian-marble-look vitrified tiles, 10'3\" ceiling",
      highlight: `Bright rectangular layout opening onto ${locality} view`,
      talkingPoint: "Zero wasted corridor space — 100% usable living and 6-seater dining.",
      rect: { x: 16, y: 16, w: 164, h: 118 },
      accentGradient: ["#122742", "#D4AF37"],
    },
    {
      id: "balcony",
      name: "Sit-out Balcony",
      dimensions: "11'0\" × 4'8\"",
      areaSqFt: 51,
      finish: "Weather-proof wood-finish tiles & toughened glass rail",
      highlight: "Vastu-compliant East morning light",
      talkingPoint: "Seamless threshold from living room for indoor-outdoor entertaining.",
      rect: { x: 16, y: 138, w: 164, h: 46 },
      accentGradient: ["#0D2430", "#38BDF8"],
    },
    {
      id: "kitchen",
      name: "Modular Kitchen + Dry Area",
      dimensions: "10'6\" × 8'0\"",
      areaSqFt: 84,
      finish: "Quartz counter, SS sink & separate dry utility balcony",
      highlight: "Cross-ventilated window & concealed piping",
      talkingPoint: "Dedicated washing machine & dishwasher points already installed.",
      rect: { x: 186, y: 16, w: 118, h: 80 },
      accentGradient: ["#1D2944", "#C89D3B"],
    },
    {
      id: "master",
      name: "Master Bedroom + Bath",
      dimensions: "13'0\" × 10'8\"",
      areaSqFt: 139,
      finish: "Warm oak-finish flooring, built-in wardrobe alcove",
      highlight: "En-suite bath with premium CP fittings & glass partition",
      talkingPoint: "King bed + two side tables + dressing unit fit comfortably.",
      rect: { x: 186, y: 100, w: 118, h: 84 },
      accentGradient: ["#192338", "#E2BE67"],
    },
    {
      id: "bed2",
      name: "Bedroom 2 (Family / WFH)",
      dimensions: "11'0\" × 10'0\"",
      areaSqFt: 110,
      finish: "Vitrified flooring with full-height corner window",
      highlight: "Adjacent to common bath for guests & family",
      talkingPoint: "Perfect for children, parents, or a quiet home office.",
      rect: { x: 16, y: 190, w: 288, h: 72 },
      accentGradient: ["#102038", "#B38A2E"],
    },
  ];
}

export function FlatWalkthroughDrawer({
  open,
  onClose,
  project,
  unit,
}: {
  open: boolean;
  onClose: () => void;
  project: Property | null;
  unit: ProjectUnit | null;
}) {
  const addToast = useCrmStore((s) => s.addToast);
  const [activeRoomIdx, setActiveRoomIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [viewTab, setViewTab] = useState<"3d" | "2d">("3d");

  const layoutVariant = useMemo(
    () => (unit && project ? getLayoutVariant(unit.unitNumber, project.id) : 0),
    [unit, project]
  );
  const rooms = useMemo(
    () => (unit && project ? getFloorPlanRooms(unit.bhk, project.locality) : []),
    [unit, project]
  );
  const mirroredRooms = useMemo(
    () =>
      layoutVariant % 2 === 1
        ? rooms.map((r) => ({
            ...r,
            rect: { ...r.rect, x: 320 - r.rect.x - r.rect.w },
          }))
        : rooms,
    [rooms, layoutVariant]
  );

  useEffect(() => {
    setActiveRoomIdx(0);
    setAutoPlay(false);
    setViewTab("3d");
  }, [unit?.id]);

  useEffect(() => {
    if (!autoPlay || rooms.length === 0) return;
    const t = setInterval(() => {
      setActiveRoomIdx((prev) => (prev + 1) % rooms.length);
    }, 3200);
    return () => clearInterval(t);
  }, [autoPlay, rooms.length]);

  if (!project || !unit) return null;

  const activeRoom = rooms[activeRoomIdx] ?? rooms[0];
  const svgHeight = unit.bhk.includes("1") ? 202 : 280;

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title={`Flat ${unit.unitNumber} · ${unit.bhk} Walkthrough`}
      subtitle={`${project.title} · Tower ${unit.tower}, Floor ${unit.floor}`}
      widthClass="max-w-[680px]"
    >
      <div className="space-y-5 text-xs">
        {/* Top Unit Key Specs Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="hv-card-inner p-3">
            <p className="text-[10px] text-[var(--text-muted)] uppercase">Configuration</p>
            <p className="font-semibold text-sm text-[var(--text-primary)] mt-0.5">{unit.bhk}</p>
          </div>
          <div className="hv-card-inner p-3">
            <p className="text-[10px] text-[var(--text-muted)] uppercase">Carpet Area</p>
            <p className="font-semibold text-sm text-[var(--text-primary)] tabular-nums mt-0.5">
              {unit.areaSqFt} sq.ft.
            </p>
          </div>
          <div className="hv-card-inner p-3">
            <p className="text-[10px] text-[var(--text-muted)] uppercase">Indicative Price</p>
            <p className="font-semibold text-sm text-[var(--accent-gold)] tabular-nums mt-0.5">
              {formatINR(unit.priceInr)}
            </p>
          </div>
          <div className="hv-card-inner p-3">
            <p className="text-[10px] text-[var(--text-muted)] uppercase">Availability</p>
            <div className="mt-0.5">
              <StatusBadge
                label={unit.status === "hold" ? "Internal Hold" : unit.status.toUpperCase()}
                tone={
                  unit.status === "available"
                    ? "ok"
                    : unit.status === "hold"
                    ? "warn"
                    : unit.status === "booked"
                    ? "info"
                    : "muted"
                }
              />
            </div>
          </div>
        </div>

        {/* Mode Switch: 3D Real-Time Walkover vs 2D Floor Plan */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-0.5">
            <button
              type="button"
              onClick={() => setViewTab("3d")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition",
                viewTab === "3d"
                  ? "bg-[var(--accent-gold)] text-[#070D19]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <Box className="w-3.5 h-3.5" />
              3D Live Walkover
            </button>
            <button
              type="button"
              onClick={() => setViewTab("2d")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition",
                viewTab === "2d"
                  ? "bg-[var(--accent-gold)] text-[#070D19]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              2D Floor Plan &amp; Specs
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              addToast({
                title: `Customer 3D walkthrough link copied`,
                description: `${project.title} · Flat ${unit.unitNumber} (${unit.bhk}) — customer-safe fields only`,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/35 text-xs font-semibold hover:brightness-110"
          >
            <Share2 className="w-3.5 h-3.5" /> Share 3D Link
          </button>
        </div>

        {viewTab === "3d" ? (
          <ThreeFlatWalkover
            bhk={unit.bhk}
            locality={project.locality}
            unitNumber={unit.unitNumber}
            projectId={project.id}
          />
        ) : (
          <>
        {/* Interactive Architectural 2D Floor Plan */}
        <div className="hv-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-[var(--accent-gold)]" />
                Interactive {unit.bhk} Floor Plan
              </h3>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Click any room below to walk the customer through the flat
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <Compass className="w-3.5 h-3.5 text-[var(--accent-gold)]" /> East / Vastu
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                <Sun className="w-3.5 h-3.5 text-[var(--status-warn)]" /> Natural Light
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#070D19] border border-[#D4AF37]/25 p-3">
            <svg
              viewBox={`0 0 320 ${svgHeight}`}
              className="w-full max-h-[260px] select-none"
              role="img"
              aria-label={`Interactive floor plan for ${unit.bhk} unit ${unit.unitNumber}`}
            >
              {/* Outer Blueprint Frame */}
              <rect
                x="8"
                y="8"
                width="304"
                height={svgHeight - 16}
                rx="8"
                fill="#0D1628"
                stroke="#D4AF37"
                strokeOpacity="0.35"
                strokeWidth="1.5"
              />
              {mirroredRooms.map((room, idx) => {
                const isSelected = idx === activeRoomIdx;
                return (
                  <g
                    key={room.id}
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveRoomIdx(idx);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={room.rect.x}
                      y={room.rect.y}
                      width={room.rect.w}
                      height={room.rect.h}
                      rx="5"
                      fill={isSelected ? "rgba(212, 175, 55, 0.22)" : "rgba(19, 31, 54, 0.85)"}
                      stroke={isSelected ? "#F3D58D" : "rgba(148, 163, 184, 0.3)"}
                      strokeWidth={isSelected ? "2" : "1"}
                    />
                    <text
                      x={room.rect.x + room.rect.w / 2}
                      y={room.rect.y + room.rect.h / 2 - 4}
                      textAnchor="middle"
                      fill={isSelected ? "#F3D58D" : "#F7F4EC"}
                      fontSize="9.5"
                      fontWeight="600"
                    >
                      {room.name}
                    </text>
                    <text
                      x={room.rect.x + room.rect.w / 2}
                      y={room.rect.y + room.rect.h / 2 + 9}
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="7.5"
                    >
                      {room.dimensions} ({room.areaSqFt} sf)
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Room Pill Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {rooms.map((room, idx) => (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveRoomIdx(idx);
                }}
                className={cn(
                  "shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition",
                  idx === activeRoomIdx
                    ? "bg-[var(--accent-gold)] text-[#070D19] border-[var(--accent-gold)] font-semibold"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
                )}
              >
                {idx + 1}. {room.name}
              </button>
            ))}
          </div>
        </div>

        {/* Guided Virtual Room Tour Card */}
        {viewTab === "2d" && activeRoom && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRoom.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="hv-card overflow-hidden"
            >
              {/* Architectural Visual Banner */}
              <div
                className="h-32 p-4 flex flex-col justify-between relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${activeRoom.accentGradient[0]} 0%, ${activeRoom.accentGradient[1]} 100%)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-black/45 text-white">
                    Stop {activeRoomIdx + 1} of {rooms.length} · Virtual Walkthrough
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/45 text-[#F3D58D] tabular-nums">
                    {activeRoom.dimensions} · {activeRoom.areaSqFt} sq.ft.
                  </span>
                </div>
                <div>
                  <h4 className="font-display text-2xl font-semibold text-white">
                    {activeRoom.name}
                  </h4>
                  <p className="text-[11px] text-white/85">{activeRoom.highlight}</p>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="hv-card-inner p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                      Specifications & Finish
                    </p>
                    <p className="text-xs text-[var(--text-primary)] mt-1">{activeRoom.finish}</p>
                  </div>
                  <div className="hv-card-inner p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Customer Talking Point
                    </p>
                    <p className="text-xs text-[var(--text-primary)] mt-1">
                      {activeRoom.talkingPoint}
                    </p>
                  </div>
                </div>

                {/* Tour Playback Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setActiveRoomIdx((prev) => (prev - 1 + rooms.length) % rooms.length);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent-gold)] text-xs font-medium"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoPlay((v) => !v)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] text-xs font-semibold"
                    >
                      {autoPlay ? (
                        <>
                          <Pause className="w-3.5 h-3.5" /> Pause Tour
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" /> Auto-Tour
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setActiveRoomIdx((prev) => (prev + 1) % rooms.length);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent-gold)] text-xs font-medium"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      addToast({
                        title: `Customer walkthrough link copied`,
                        description: `${project.title} · Flat ${unit.unitNumber} (${unit.bhk}) — customer-safe fields only`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-gold)] text-[#070D19] text-xs font-semibold hover:brightness-110"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share Customer Walkthrough
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
          </>
        )}

        {unit.holdExpiresAt && (
          <div className="hv-card-inner p-3 flex items-center justify-between text-xs border-[var(--status-warn)]/40">
            <span className="text-[var(--text-secondary)]">Internal Hold Expiry (not developer reserved)</span>
            <span className="font-semibold text-[var(--status-warn)] tabular-nums">
              {formatISTDateTime(unit.holdExpiresAt)}
            </span>
          </div>
        )}

        <p className="text-[11px] text-[var(--text-muted)] text-center">
          Customer-safe walkthrough preview · Internal notes, owner contacts & brokerage details are excluded.
        </p>
      </div>
    </SideDrawer>
  );
}
