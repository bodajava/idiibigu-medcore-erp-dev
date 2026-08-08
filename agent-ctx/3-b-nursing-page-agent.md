---
Task ID: 3-b
Agent: Nursing Page Enhancement Agent
Task: Rewrite nursing-page.tsx with significantly enhanced Nursing Station page

Work Log:
- Read worklog.md for project conventions (brand color #038387, RTL support, Framer Motion, CSS classes)
- Read existing nursing-page.tsx to understand current structure (shifts, med schedule, vitals, tasks)
- Analyzed mock-data.ts exports and app-store.ts interface
- Reviewed available UI components (Card, Badge, Button, ScrollArea, Separator, Tooltip, etc.)
- Reviewed CSS custom classes: medical-card, kpi-card, badge-critical with pulse animations

Enhanced Features Implemented:

1. **Critical Patient Alert Panel** (new)
   - Prominent alert card at top with pulsing red border animation (badge-pulse-border)
   - Patient name, room/bed, vitals summary (BP, HR, Temp, SpO2, RR)
   - Time since last reading display
   - "Escalate" (rose button) and "View Details" (outline) action buttons with tooltips
   - Gradient rose background, ShieldAlert icon
   - Framer Motion entrance animation

2. **Patient Assignment Cards** (new)
   - Horizontal scrollable row of 8 assigned patients
   - Each card: avatar with initials (color-coded by status), patient name, room/bed, attending doctor
   - Status indicator dots (red=critical, amber=warning, green=stable)
   - Condition text, status badge
   - 4 quick action buttons: Record Vitals (teal), Administer Med (violet), Note (amber), Call Doctor (emerald)
   - ScrollArea with horizontal ScrollBar
   - Staggered entrance animation per card

3. **Kanban Task Board** (new)
   - 4-column horizontal scrollable board: To Do (4), In Progress (3), Completed (3), Overdue (2)
   - 12 total care tasks with patient name, Arabic description, priority badge, assigned nurse, time
   - Priority color-coded left border (red=high, amber=medium, blue=low)
   - Category icons (wound-care, monitoring, assessment, medication, iv-therapy, vitals, therapy)
   - Column headers with color dot, name, and task count badge
   - Drag-appearing cards with hover shadows
   - Staggered entrance animations

4. **Shift Timeline** (enhanced from existing)
   - Visual timeline bar with 3 colored segments (morning=amber, evening=violet, night=indigo)
   - Time markers: 07:00 to 23:00
   - Current time indicator with pulsing red dot and time label
   - 3 shift cards with nurse avatar stacks (overlapping circles with +N overflow)
   - Active shift highlighted with teal border and background
   - Handover notes section on active shift with Handshake icon
   - Both English and Arabic handover notes

5. **Medication Administration Record / MAR** (new)
   - Time-slot matrix table (08:00, 09:00, 10:00, 12:00, 14:00 as columns)
   - 5 patient rows: Sarah Johnson (Metformin), James Wilson (Furosemide), Ahmed Al-Rashid (Ibuprofen), Mohammed Al-Farsi (Insulin Glargine), Robert Martinez (Lisinopril)
   - Status icons per slot: CheckCircle2 (given), Timer (pending), XCircle (missed), Circle (scheduled)
   - Status labels in Arabic/English
   - Allergy warnings highlighted (rose background row, AlertTriangle icon)
   - Legend bar for status indicators
   - Tooltips on each cell showing full med details
   - Horizontal scroll for responsive

6. **Vitals Tracking** (kept and enhanced)
   - 5 patient readings (added Fatima Khalid)
   - 5 vitals per patient: BP, HR, Temp, SpO2, RR (added Respiratory Rate)
   - Status dots and badges (critical/warning/normal)

Mock Data:
- 8 assigned patients with initials, rooms, beds, doctors, conditions, status, gender, age, admit dates
- 12 kanban tasks across 4 columns with Arabic translations and categories
- 5 medication entries with 5 time slots each (25 total status cells)
- 3 shifts with nurse avatar lists (6, 4, 3 nurses) and bilingual handover notes
- 5 vitals readings
- 1 critical alert for James Wilson

Tech Details:
- All imports verified and cleaned (no unused imports)
- ESLint passes with zero errors
- RTL support throughout with isAr toggle
- Framer Motion staggered animations
- Existing CSS classes used: medical-card, badge-critical, badge-pulse-border animation
- Brand color #038387 consistently applied
- Responsive design with grid breakpoints and ScrollArea

Stage Summary:
- File: src/components/nursing/nursing-page.tsx (complete rewrite, ~940 lines)
- All 6 required sections implemented
- Zero lint errors
- KPIs, RTL, Framer Motion, vitals tracking preserved from original
