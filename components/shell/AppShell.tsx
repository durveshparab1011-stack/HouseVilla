"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  PhoneCall,
  MapPin,
  AlertTriangle,
  Building2,
  FileBarChart2,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  Sun,
  Moon,
  Play,
  Menu,
  X,
  Shield,
  Calendar,
} from "lucide-react";
import { HomevillaLogo } from "@/components/brand/HomevillaLogo";
import { BRAND_TOKENS } from "@/styles/brand-tokens";
import { cn } from "@/lib/formatters";
import { useCrmStore } from "@/store/useCrmStore";
import { getRoleScope } from "@/store/selectors";
import { DateFilterKey, RoleView } from "@/data/types";
import { SplashIntro } from "./SplashIntro";
import { CommandPalette } from "./CommandPalette";
import { DemoTourOverlay } from "./DemoTourOverlay";
import { PageSkeleton, ToastContainer } from "@/components/ui/Primitives";

const NAV_ITEMS = [
  { href: "/", label: "Control Room", icon: LayoutDashboard },
  { href: "/scorecards", label: "Scorecards", icon: Users },
  { href: "/telecallers", label: "Telecaller Evidence", icon: PhoneCall },
  { href: "/site-visits", label: "Site Visits", icon: MapPin },
  { href: "/exceptions", label: "Exceptions", icon: AlertTriangle },
  { href: "/listings", label: "Listings & Inventory", icon: Building2 },
  { href: "/reports", label: "Reports & Health", icon: FileBarChart2 },
];

const MOBILE_BOTTOM_NAV = [
  { href: "/", label: "Control", icon: LayoutDashboard },
  { href: "/exceptions", label: "Alerts", icon: AlertTriangle },
  { href: "/telecallers", label: "Calls", icon: PhoneCall },
  { href: "/site-visits", label: "Visits", icon: MapPin },
  { href: "/listings", label: "Flats", icon: Building2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [navLoading, setNavLoading] = useState(false);

  const theme = useCrmStore((s) => s.theme);
  const toggleTheme = useCrmStore((s) => s.toggleTheme);
  const sidebarCollapsed = useCrmStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useCrmStore((s) => s.setSidebarCollapsed);
  const branchId = useCrmStore((s) => s.branchId);
  const setBranchId = useCrmStore((s) => s.setBranchId);
  const branches = useCrmStore((s) => s.branches);
  const dateFilter = useCrmStore((s) => s.dateFilter);
  const setDateFilter = useCrmStore((s) => s.setDateFilter);
  const roleView = useCrmStore((s) => s.roleView);
  const setRoleView = useCrmStore((s) => s.setRoleView);
  const exceptions = useCrmStore((s) => s.exceptions);
  const setCommandPaletteOpen = useCrmStore((s) => s.setCommandPaletteOpen);
  const startDemoTour = useCrmStore((s) => s.startDemoTour);

  const scope = getRoleScope(roleView);
  const unreadAlerts = exceptions.filter(
    (e) =>
      (e.severity === "Critical" || e.severity === "High") &&
      e.status !== "Resolved" &&
      e.status !== "Dismissed"
  ).length;

  useEffect(() => {
    setMobileNavOpen(false);
    setNavLoading(true);
    const t = setTimeout(() => setNavLoading(false), 320);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hv-theme");
      if (stored === "light" || stored === "dark") {
        useCrmStore.getState().setTheme(stored);
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SplashIntro />
      <CommandPalette />
      <DemoTourOverlay />
      <ToastContainer />

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-all duration-200 sticky top-0 h-screen",
          sidebarCollapsed ? "w-[74px]" : "w-[260px]"
        )}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-hairline)]">
          <Link href="/" className="min-w-0">
            <HomevillaLogo collapsed={sidebarCollapsed} />
          </Link>
        </div>

        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors",
                  active
                    ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/30"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-transparent"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                {!sidebarCollapsed && item.href === "/exceptions" && unreadAlerts > 0 && (
                  <span className="ml-auto text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[var(--status-crit-bg)] text-[var(--status-crit)] tabular-nums">
                    {unreadAlerts}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border-hairline)] space-y-2">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
          {!sidebarCollapsed && (
            <div className="text-center text-[11px] text-[var(--text-muted)] py-1 rounded-lg bg-[var(--bg-elevated)]">
              {BRAND_TOKENS.prototypeBadge}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer Nav */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 w-64 h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] flex flex-col">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-hairline)]">
              <HomevillaLogo compact />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 rounded-lg text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
                      active
                        ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[var(--border-hairline)] text-center text-[11px] text-[var(--text-muted)]">
              {BRAND_TOKENS.prototypeBadge}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Glass Top Bar */}
        <header className="sticky top-0 z-30 glass-topbar border-b border-[var(--border-hairline)]">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
            {/* Left: Mobile menu + compact mobile logo + Search */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-2 rounded-xl border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="lg:hidden min-w-0 flex-1 overflow-hidden">
                <HomevillaLogo compact hideSubtitle />
              </div>

              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                aria-label="Open search"
                className="lg:hidden p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-gold)] shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] hover:border-[var(--accent-gold)]/50 transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                <span className="hidden 2xl:inline">Search leads, properties, exceptions...</span>
                <span className="2xl:hidden">Search...</span>
                <kbd className="hidden xl:inline px-1.5 py-0.5 text-[10px] rounded bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                  Ctrl+K
                </kbd>
              </button>
            </div>

            {/* Right: Branch, Date, Role Switcher, Demo, Bell, Theme */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Branch Switcher */}
              <select
                aria-label="Branch filter"
                value={scope.forcedBranchId ?? branchId}
                disabled={Boolean(scope.forcedBranchId)}
                onChange={(e) => setBranchId(e.target.value)}
                className="hidden md:block h-8 px-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] disabled:opacity-60"
              >
                <option value="ALL">All Branches (3)</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              {/* Global Date Filter */}
              <div className="hidden sm:flex items-center gap-1 h-8 px-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
                <Calendar className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                <select
                  aria-label="Global date filter"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value as DateFilterKey)}
                  className="bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="today">Today (IST)</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="this_week">This Week</option>
                  <option value="this_month">This Month</option>
                </select>
              </div>

              {/* View As Role Switcher (hidden on < md, placed in Mobile Utility Strip below) */}
              <div className="hidden md:flex items-center gap-1 h-8 px-2 rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold-soft)]">
                <Shield className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                <select
                  aria-label="View as role"
                  value={roleView}
                  onChange={(e) => setRoleView(e.target.value as RoleView)}
                  className="bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="owner">View as: Owner</option>
                  <option value="branch_manager">View as: Branch Manager</option>
                  <option value="telecaller">View as: Telecaller</option>
                </select>
              </div>

              {/* Start Demo */}
              <button
                type="button"
                onClick={startDemoTour}
                className="hidden xl:inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-semibold bg-[var(--accent-gold)] text-[#070D19] hover:brightness-110 transition"
              >
                <Play className="w-3 h-3 fill-current" />
                Start demo
              </button>

              {/* Notification Bell */}
              <Link
                href="/exceptions"
                aria-label={`View ${unreadAlerts} open high/critical alerts`}
                className="relative p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-gold)]/40 transition-colors"
              >
                <Bell className="w-4 h-4 text-[var(--text-secondary)]" />
                {unreadAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--status-crit)] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadAlerts}
                  </span>
                )}
              </Link>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                className="p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-gold)]/40 transition-colors"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-[var(--accent-gold)]" />
                ) : (
                  <Moon className="w-4 h-4 text-[var(--text-primary)]" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Mobile & Small-Tablet Quick Filter Bar (Branch + Date + Role) */}
        <div className="md:hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 grid grid-cols-3 gap-1.5">
          <select
            aria-label="Mobile branch filter"
            value={scope.forcedBranchId ?? branchId}
            disabled={Boolean(scope.forcedBranchId)}
            onChange={(e) => setBranchId(e.target.value)}
            className="h-8 px-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[11px] text-[var(--text-primary)] disabled:opacity-60 truncate"
          >
            <option value="ALL">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Mobile date filter"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilterKey)}
            className="h-8 px-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[11px] text-[var(--text-primary)] truncate"
          >
            <option value="today">Today (IST)</option>
            <option value="yesterday">Yesterday</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
          </select>

          <select
            aria-label="Mobile view as role"
            value={roleView}
            onChange={(e) => setRoleView(e.target.value as RoleView)}
            className="h-8 px-2 rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold-soft)] text-[11px] font-medium text-[var(--text-primary)] truncate"
          >
            <option value="owner">Role: Owner</option>
            <option value="branch_manager">Role: Manager</option>
            <option value="telecaller">Role: Telecaller</option>
          </select>
        </div>

        {/* Role Scope Banner when not Owner */}
        {roleView !== "owner" && (
          <div className="bg-[var(--accent-gold-soft)] border-b border-[var(--accent-gold)]/30 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Scoped View Active:</strong> {scope.roleLabel} ·{" "}
              {scope.canMaskPhones ? "Customer phones masked · " : ""}
              Brokerage amounts locked
            </span>
            <button
              type="button"
              onClick={() => setRoleView("owner")}
              className="font-semibold text-[var(--accent-gold)] underline"
            >
              Return to Owner view
            </button>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5 sm:py-6 pb-24 lg:pb-6">
          {navLoading ? <PageSkeleton /> : children}
        </main>

        {/* Subtle Footer */}
        <footer className="border-t border-[var(--border-hairline)] px-4 sm:px-6 py-3 pb-20 lg:pb-3 text-[11px] text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>{BRAND_TOKENS.legalName} · Homevilla CRM v2.5.4</span>
          <span className="px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
            {BRAND_TOKENS.prototypeBadge}
          </span>
        </footer>

        {/* Mobile & Tablet Thumb-Friendly Bottom Nav */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-lg border-t border-[var(--border-hairline)] px-2 py-1.5 flex items-center justify-around shadow-[0_-8px_24px_rgba(0,0,0,0.35)]"
        >
          {MOBILE_BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition-colors",
                  active
                    ? "text-[var(--accent-gold)] bg-[var(--accent-gold-soft)]"
                    : "text-[var(--text-secondary)]"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
