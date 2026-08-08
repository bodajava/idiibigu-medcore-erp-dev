---
Task ID: 3-e
Agent: Accounting-Page-Agent
Task: Rewrite accounting-page.tsx with enhanced Financial Accounting features

Work Log:
- Read existing accounting-page.tsx and worklog.md to understand project conventions
- Identified existing patterns: RTL support via `isAr`, brand color #038387, Framer Motion animations, medical-card/kpi-card CSS classes, Recharts for charts
- Preserved all existing sections: KPI cards (5), monthly financial area chart, recent transactions (8), chart of accounts (11), page header
- Added Cash Flow Statement tab with waterfall chart (ComposedChart), opening/closing balance cards, inflow/outflow breakdowns, gradient closing balance banner
- Added Budget vs Actual Tracker tab with 6 departments (Emergency, Cardiology, Orthopedics, Pediatrics, Laboratory, Pharmacy), progress bars, variance ($/%), color-coded over/under budget badges
- Added Revenue Breakdown PieChart with 5 segments (Consultation, Lab, Pharmacy, Procedures, Insurance), interactive hover highlighting, legend
- Added Journal Entries tab with 8 entries, desktop table + mobile cards, status badges (Posted/Draft/Pending Review), account badges, reference numbers
- Added Accounts Receivable Aging section with 5 buckets (Current, 30, 60, 90, 90+ days), animated progress bars, stacked horizontal bar summary, risk color coding
- Added Quick Actions row with 5 branded buttons (New Journal Entry, Record Payment, Generate Report, Reconcile, Tax Filing)
- Implemented tabbed navigation with Radix Tabs (Overview, Cash Flow, Budget, Journal)
- All new sections support RTL (Arabic/English) with isAr toggle
- All new sections use Framer Motion animations for entrance effects
- Lint passes with no errors, dev server compiles successfully

Stage Summary:
- File: src/components/accounting/accounting-page.tsx (completely rewritten)
- 4 tab views: Overview, Cash Flow Statement, Budget vs Actual, Journal Entries
- All existing features preserved + 6 new feature sections
- Full RTL support, Framer Motion animations, responsive design
