# MedCore Project State

Last verified: 2026-08-04 (Phase 2-J acceptance in progress)

## Baseline

- Stack: Next.js/TypeScript frontend, Laravel 12/PHP backend, MariaDB, Redis, Docker Compose.
- Last clean checkpoint before current work: `aa47682` (`fix: resolve hr status badge translation key type signature and empty translation values`).
- Completed domains: platform/auth/tenancy, clinical core, billing/accounting, laboratory, pharmacy, admissions/nursing, EMR, insurance, large medication import, Arabic/mobile remediation.
- Global UI contract: bilingual EN/AR, correct RTL, no horizontal overflow, real APIs only, no fake success or production mock fallback.

## Active Work

Phase 2-J: Procurement and enterprise inventory.

- Backend domain, APIs, tenant scoping, inventory services, permissions, and isolated tests are implemented.
- Frontend BFF routes, Zod contracts, TanStack Query hooks, bilingual responsive procurement page, and the real pharmacy reorder workflow are implemented.
- A live E2E test creates a purchase requisition through the UI and verifies it in Procurement on a 390x844 viewport.
- Development MariaDB required an additive UUID repair migration because earlier Phase 2-J migrations had already been applied before their line UUID columns were added.
- Final acceptance gates and checkpoint commit remain; no Phase 2-J commit exists yet.

## Execution Order

1. Run the complete Phase 2-J acceptance gates and create a checkpoint commit without pushing.
2. Audit every remaining static or broken module; prioritize real messaging and WebRTC calls.

## Non-Negotiable Safety

- No push, destructive database reset, volume deletion, or modification of `frontend/db/custom.db`.
- Backend tests run only through the isolated test runner.
- Never log secrets or clinical narrative data.
- Preserve all unrelated user changes.
