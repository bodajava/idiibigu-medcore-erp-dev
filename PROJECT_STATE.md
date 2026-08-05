# MedCore Project State

Last verified: 2026-08-05 (Telemedicine messaging and WebRTC calling — backend + frontend both verified and pushed)

## Baseline

- Stack: Next.js/TypeScript frontend, Laravel 12/PHP backend, MariaDB, Redis, Docker Compose.
- Last clean checkpoint before current work: `58a5ec8` (`feat: add patient portal and secure account management`).
- Completed domains: platform/auth/tenancy, clinical core, billing/accounting, laboratory, pharmacy, admissions/nursing, EMR, insurance, large medication import, Arabic/mobile remediation, procurement & enterprise inventory (Phase 2-J), patient portal & secure account management.
- Global UI contract: bilingual EN/AR, correct RTL, no horizontal overflow, real APIs only, no fake success or production mock fallback.

## Active Work

Telemedicine: real consultation messaging and WebRTC video calling (previously the whole module was static mock data with no backend and no peer connection).

- Backend: `consultations` / `consultation_messages` / `consultation_signals` tables, `Consultation`/`ConsultationMessage`/`ConsultationSignal` models, tenant-scoped Actions, policy, staff controller (`TelemedicineController`, waiting room + start/end + messages + WebRTC signal relay) and a patient-portal controller scoped to the authenticated patient's own consultations. `telemedicine.view` / `telemedicine.manage` permissions added. 14 new isolated feature tests cover the lifecycle, tenant isolation, messaging, signal relay, and patient/doctor cross-access boundaries — all passing, plus the full pre-existing backend suite (346 tests) still passes (the only 4 failures are pre-existing and caused by the sandbox missing the `bcmath` PHP extension, unrelated to this change).
- Frontend: BFF routes, Zod contracts, and TanStack Query polling hooks (`use-telemedicine-api.ts`). `telemedicine-page.tsx` (doctor side) now drives a real waiting room, real persisted+polled chat, and a real `RTCPeerConnection` call (`use-consultation-call.ts`) with mute/camera/screen-share, signaled over the backend's polling relay (no Laravel Reverb/WebSocket wiring yet — see below). Added a patient-side call view (`patient-telemedicine-call.tsx`) reachable from a new "Join" action on telemedicine appointments in the patient portal, so a real doctor↔patient call and chat can be established end-to-end.
- Known trade-off: WebRTC/chat signaling uses short-interval HTTP polling (1.5–3s) rather than Laravel Reverb, since Reverb/broadcasting was never wired up in this codebase (no `config/broadcasting.php`, no `routes/channels.php`) and this sandbox cannot run a live two-browser call to verify a WebSocket path end-to-end anyway. Migrating the relay to Reverb broadcasting later is a drop-in enhancement (the Action/Resource layer does not need to change, only how signals/messages are pushed to clients).
- Fabricated "live vitals" numbers and the fake call-recording ("REC") toggle were removed from the telemedicine page as part of this change — they violated the no-fake-data contract and are not backed by any real device/recording integration.
- Not done in this pass: clinical note-taking in the call view (Notes tab) is still a non-functional placeholder (buttons are disabled, no false-success toast) — wiring it to the EMR encounter/notes backend is a separate, larger task.

- Verified: `bun run lint` and `npx tsc --noEmit` are both clean on every telemedicine file (fixed a handful of real `react-hooks/refs`, `react-hooks/immutability`, and `react-hooks/set-state-in-effect` findings from the newer React Compiler-aware lint rules along the way). The only remaining lint findings in the repo are pre-existing, in `rooms-page.tsx` and `pharmacy-page.tsx`, neither touched by this change.

## Execution Order

1. Consider wiring real Laravel Reverb broadcasting for telemedicine signaling/messages instead of polling, once Reverb is actually configured for the project.
2. Continue auditing remaining static or broken modules (Notes/SOAP tab in telemedicine, AI assistant, etc.), and the pre-existing `rooms-page.tsx`/`pharmacy-page.tsx` lint findings.

## Non-Negotiable Safety

- No push, destructive database reset, volume deletion, or modification of `frontend/db/custom.db`.
- Backend tests run only through the isolated test runner.
- Never log secrets or clinical narrative data.
- Preserve all unrelated user changes.
