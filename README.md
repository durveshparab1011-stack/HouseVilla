# Homevilla Realty — Owner Control Room (Prototype)

A clickable, stateful prototype of the owner-facing side of **Homevilla CRM v2.5.4** for **HOMEVILLA REALTY PVT LTD** (Mumbai, Navi Mumbai, Thane, Pune, Nashik).

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Zero API keys, zero external services, and zero database setup required.

## Tech Stack
- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/postcss`) + custom luxury Navy & Gold design tokens (`styles/tokens.css`, `styles/brand-tokens.ts`)
- **Zustand** (`store/useCrmStore.ts`) with 1:1 reconciled selectors (`store/selectors.ts`)
- **Framer Motion**, **Recharts**, **@dnd-kit**, **lucide-react**, **date-fns** (`Asia/Kolkata`)

## Screens Built
1. **Owner Control Room** (`/`) — Executive Pulse strip, 10-category Owner Action List (Done / Snooze with reason / Reassign with reason / Undo / Admin Settings), 8 draggable & pinnable KPI cards with 1:1 drill-down drawers, and animated 7-stage Pipeline Funnel.
2. **Staff Scorecards** (`/scorecards`) — 5 role tabs, volume & quality side-by-side, attribution switcher, optional admin-toggled weighted score with visible formula, effective-dated Target Editor, and non-payroll notice.
3. **Telecaller Evidence View** (`/telecallers`) — Expandable workload, SLA tracking, `System Verified` vs `CRM Logged / Unverified` calls, WhatsApp delivery states, inline "Contacted" definition, and non-accusatory review prompts.
4. **Site-Visit Monitoring** (`/site-visits`) — 5-stage visit pipeline, Agent Quality View, GPS/OTP/Photo verification vs `Not Applicable`, incomplete draft flags, and `Pending / Received / Expired` feedback.
5. **Exception Queue** (`/exceptions`) — All 10 exception types, 4 severities, deterministic keys, full lifecycle (`Acknowledge` ≠ `Resolve`), auto-escalation countdowns, and trend charts.
6. **Listings, Posting Proof & Inventory** (`/listings`) — 7-channel posting register (`Staff Reported` vs `Verified` vs `Proof Missing`), honest connector status panel, zero-enquiry flags with snooze-with-reason, and tower/floor/unit inventory grid.
7. **Daily Owner Report & System Health** (`/reports`) — 7:30 PM `Asia/Kolkata` daily owner email preview, schedule settings with audit line, delivery log, and System Health strip with job retry.

## Swapping Brand Logo & Colors
Edit `styles/brand-tokens.ts` and `components/brand/HomevillaLogo.tsx` (plus `app/icon.svg` for the favicon).
