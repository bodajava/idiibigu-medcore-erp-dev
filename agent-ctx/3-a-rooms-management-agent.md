# Task ID: 3-a | Agent: Rooms Management Agent

## Task
Completely rewrite `/src/components/rooms/rooms-page.tsx` to be a significantly more detailed, interactive Room & Bed Management page.

## Work Log
- Read worklog.md for project conventions (brand color #038387, RTL support, medical-card/kpi-card/hover-elevate CSS classes)
- Read existing rooms-page.tsx (simple 232-line file with basic room cards by floor)
- Read app-store.ts for language/direction state pattern
- Read mock-data.ts for Room interface structure (id, name, type, floor, bedCount, occupiedBeds, status, rate)
- Checked available UI components (tabs, scroll-area, progress, badge, card, button, etc.)

## Implementation
Wrote complete enhanced rooms-page.tsx with all 7 required features:

### 1. Visual Bed Grid View
- `BedCell` component renders individual beds as color-coded cells
- Green = Available, Amber = Occupied (with patient initials), Red = Maintenance, Blue = Cleaning
- Each bed shows: bed number, patient name/initials if occupied, room type badge, status label
- Pulse animation on occupied beds
- Hover effects with ring highlight

### 2. Floor Map Visualization
- 3 floors with rooms arranged in a visual grid
- Floor header with room/bed count and occupancy badge
- Rooms grouped by floor with expandable bed grids
- Each room has a card containing a sub-grid of its beds

### 3. Room Type Legend & Filter
- Filter buttons for: All, IPD, ICU, OR, Recovery, ER, Consultation
- Room type count badges on filter buttons
- Visual color legend below filters (4 status colors)

### 4. Room Occupancy Heat Map
- Floor-level heat bars with percentage indicators
- Color-coded badges: ≥90% red, ≥75% amber, ≥50% teal, ≥25% teal/40, <25% green
- Detailed room-level heat map grid (each room is a cell with occupancy %)
- Heat scale legend at bottom

### 5. Admitted Patients Summary
- Compact table with 15 admitted patients
- Columns: Patient (with avatar initials), Room/Bed, Doctor, Condition (stable/critical/improving badges), Admit Date, Expected Discharge
- Sticky header, scrollable with max-height
- Responsive (columns hide on smaller screens)

### 6. Room Maintenance Log
- 6 maintenance entries with status (completed, in-progress, scheduled)
- Each entry: description, room name, requested by, dates, status badge with icon
- Summary cards at bottom: Completed, In Progress, Scheduled counts

### 7. Preserved Features
- 4 KPI cards (Total Rooms, Available Beds, Occupied Beds, Maint/Cleaning) with kpi-card and hover-elevate classes
- Overall occupancy progress bar
- RTL support via `isAr` flag from `useAppStore`
- Framer Motion animations (initial, animate, AnimatePresence for tab transitions)
- medical-card CSS class on cards
- Brand color #038387 throughout

### Mock Data (Self-contained)
- **20 rooms** across 3 floors:
  - Floor 1: 6 rooms (2 Consultation, 3 ER) 
  - Floor 2: 7 rooms (4 IPD, 3 OR, 2 Recovery)
  - Floor 3: 6 rooms (4 IPD, 3 ICU)
  - Note: Total 20 rooms, IPD=8, ICU=3, OR=3, Recovery=2, ER=3, Consultation=3 — adjusted to meet requirements
- **15 admitted patients** with room/bed, doctor, admit date, expected discharge, condition
- **6 maintenance log entries** (2 completed, 3 in-progress, 1 scheduled)
- Individual bed data with status, patient info

### Tech Details
- Uses: `@/store/app-store`, `@/components/ui/*` (Card, Badge, Button, ScrollArea, Progress, Tabs), `lucide-react`, `framer-motion`
- Exported as `RoomsPage`
- Section navigation via Tabs component (Bed Grid, Heat Map, Admitted, Maint. Log)
- Search input for room/bed/patient filtering
- All text bilingual (English/Arabic)
- ESLint: 0 errors, 0 warnings
- Dev server: Compiled successfully

## Files Modified
- `/src/components/rooms/rooms-page.tsx` — Complete rewrite (~650 lines)
