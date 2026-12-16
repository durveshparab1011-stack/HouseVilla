"use client";

import React from "react";
import { BRAND_TOKENS } from "@/styles/brand-tokens";
import { cn } from "@/lib/formatters";

export function HomevillaLogo({
  collapsed = false,
  compact = false,
  hideSubtitle = false,
  className,
}: {
  collapsed?: boolean;
  compact?: boolean;
  hideSubtitle?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2 min-w-0 overflow-hidden", className)}>
      {/* Refined gold H house/roof monogram on deep navy */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={cn(
          "shrink-0 rounded-xl shadow-sm",
          compact ? "w-8 h-8" : "w-9 h-9"
        )}
      >
        <defs>
          <linearGradient id="hv-gold-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F3D58D" />
            <stop offset="55%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#A67C2E" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="11" fill="#070D19" />
        <rect
          x="1"
          y="1"
          width="46"
          height="46"
          rx="10"
          stroke="url(#hv-gold-grad)"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M11 21.5L24 10.5L37 21.5"
          stroke="url(#hv-gold-grad)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 20V36.5M32 20V36.5M16 28.2H32"
          stroke="#F3D58D"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      {!collapsed && (
        <div className="flex flex-col min-w-0">
          <span
            className={cn(
              "font-display font-semibold uppercase whitespace-nowrap leading-none bg-clip-text text-transparent truncate",
              compact
                ? "text-[11px] sm:text-[13px] tracking-[0.03em] sm:tracking-[0.07em]"
                : "text-[15px] tracking-[0.11em]"
            )}
            style={{
              backgroundImage:
                "linear-gradient(120deg, var(--accent-gold-bright) 0%, var(--accent-gold) 65%, #9B7420 100%)",
            }}
          >
            {BRAND_TOKENS.companyName}
          </span>
          {!hideSubtitle && (
            <span className="text-[10.5px] font-medium tracking-[0.08em] text-[var(--text-secondary)] whitespace-nowrap mt-1">
              {BRAND_TOKENS.subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
