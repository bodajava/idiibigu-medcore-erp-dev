---
Task ID: 3-c
Agent: HR-Module-Agent
Task: Rewrite HR Management page with comprehensive features

Work Log:
- Read existing hr-page.tsx and project conventions from worklog.md
- Studied mock data structure (Employee interface, mockEmployees, departments)
- Identified available UI components (Avatar, Progress, Tabs, Separator, etc.)
- Rewrote complete HR page with 6 major sections:
  1. **Recruitment Pipeline**: 5-stage visual funnel (Applied→Screening→Interview→Offer→Hired), counts/percentages per stage, 5 open positions with mini bar charts showing candidate distribution, clickable position cards with animated detail panel
  2. **Who's Out Widget**: 4 employees on leave with avatar, name, leave type icons (Sick/Vacation/Maternity/Paternity), color-coded badges, return dates, days remaining with urgency coloring
  3. **Employee Directory Enhancement**: Department filter tabs with background highlighting, work anniversary badges with Award icon overlay, StarRating component (1-5 stars), click-to-expand rows showing contact info, skills badges, certifications with expiry dates
  4. **Payroll Summary**: Monthly payroll total ($89,000), department-wise horizontal bar chart, overtime hours (142h), benefits enrollment (7/8 with progress bar), 5 recent transactions with type icons
  5. **Attendance Overview**: Donut chart (Present 85%, On Leave 5%, Absent 2%, Remote 8%), total count in center, 4 quick stat cards with icons
  6. **Training & Certifications**: 3 upcoming training sessions with date/attendees/status/progress bars, 3 expiring certifications with urgency-colored icons and countdown progress bars

- All mock data defined inline with proper TypeScript interfaces
- RTL support maintained throughout with isAr conditional rendering
- Brand color #038387 applied consistently
- CSS classes: medical-card, hover-elevate patterns
- Uses: framer-motion for animations, recharts for charts, lucide-react for icons
- Custom tooltip components for BarChart and PieChart
- ESLint passes with no errors

Stage Summary:
- File: src/components/hr/hr-page.tsx (completely rewritten)
- ~650 lines, 6 major sections, full TypeScript types
- Enhanced mock data: 8 employees with performance/skills/certifications, 5 recruitment positions, 4 on-leave employees, 3 trainings, 3 expiring certs, 5 transactions
- All sections responsive with proper grid layouts
