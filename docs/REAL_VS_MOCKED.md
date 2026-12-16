# Real vs Mocked — Prototype Boundary Note

This prototype is a **100% client-side interactive simulation** of the Homevilla CRM v2.5.4 Owner Control Room.

## What Is Real (Functional in This Prototype)
- **State & Reconciliation Engine**: All counts, filters (branch, date range, `View as` role), Action List mutations (Done, Snooze, Reassign, Undo, Settings), Exception lifecycle transitions, Target edits, Zero-Enquiry snoozes, and System Health job retries run live against the Zustand store (`store/useCrmStore.ts`) and pure selectors (`store/selectors.ts`).
- **UI/UX, Motion & Accessibility**: Dark/Light mode switching, responsive layouts (`1440px` / `1024px` / `390px`), `Ctrl/Cmd+K` command palette, `@dnd-kit` card reordering, Recharts visualizations, and the 8-step guided demo tour.
- **Indian Formatting & Guardrails**: INR Lakh/Crore formatting, `Asia/Kolkata` 12-hour timestamps, `+91` phone masking for Telecaller view, and strict exclusion of payroll, commission splits, payment gateways, and fabricated metrics.

## What Is Mocked (Simulated Data & External Providers)
- **CRM Database**: 80 leads, 25 properties/projects, 12 employees, 3 branches, 40 site visits, 15 bookings, 30 exceptions, 60 posting entries, and 10 report deliveries are seeded in `/data/*.ts` relative to `16 Dec 2026 11:30 AM IST`.
- **External Integrations**: Cloud telephony call-verification events, WhatsApp Business API delivery webhooks, WordPress (Houzez) sync status, 99acres/Magicbricks feeds, and the 7:30 PM IST SMTP report scheduler are represented with honest status labels (`System Verified`, `Staff Reported`, `Not connected`).
