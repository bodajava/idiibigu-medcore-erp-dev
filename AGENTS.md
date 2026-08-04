# GLOBAL UX ACCEPTANCE CONTRACT

This contract must be strictly followed for all frontend UI changes and additions. No feature is considered complete and no final commit should be made unless it passes these Arabic/English and Mobile Responsiveness gates.

## A. Arabic / English (RTL & LTR)

1. **Bilingual Support**: All user-facing text must support Arabic and English (Page titles, Navigation, Breadcrumbs, Buttons, Labels, Placeholders, Dialogs, Tabs, Table headers, Filters, Empty states, Loading states, Validation messages, Error toasts, Success messages, Status badges, Charts/tooltips/legends, Pagination, Confirmation messages).
2. **No Hardcoded Strings**: Do NOT add hardcoded English or Arabic text within new components if it belongs to translatable UI.
3. **Centralized Translations**: Use centralized translation keys. Do not invent a secondary translation system or duplicate local dictionaries in every page.
4. **RTL Correctness (When Arabic is selected)**:
   - `html lang="ar"`, `dir="rtl"`
   - Sidebar/Drawer/Breadcrumbs/Icons must be correct in RTL.
   - Use logical properties for spacing (margin-inline, padding-inline, inset-inline). Do not use left/right if it breaks RTL, unless the element is strictly non-directional.
   - Arrows, navigation direction, and chevrons must be correctly mirrored.
   - Forms, tables, and dialogs must function fully in RTL.
   - Mixed text (e.g., Arabic text with codes, UUIDs, emails, phones, numbers) must not break visually.
5. **Intl Formatting**: Use `Intl` for dates, numbers, and currencies (`ar-EG` for Arabic, `en-US` for English). Do not display "Invalid Date". Avoid hydration mismatches based on browser locale.
6. **Error Handling**: API/Status error codes must not be shown to the user as raw English text. Translate them in the frontend presentation layer. Keep technical codes internal.
7. **Locale Persistence**: Language selection must be saved across refreshes. No UI flash with the wrong language, no hydration warnings, and it must work across all pages.
8. **Exceptions to Translation**: Only legitimate exceptions are allowed (Codes, Emails, Drug generic names, UUIDs, External official names).

## B. Mobile Responsiveness

Test on multiple sizes, including:
- iPhone 14: 390x844
- iPhone 14 Pro Max: 430x932
- Android standard: 412x915
- Tablet: 768x1024
- Desktop: 1440x900

1. **No Horizontal Overflow**: `document.documentElement.scrollWidth <= viewport width`.
   - Exception: Data tables can be horizontally scrollable within their internal container, but not the entire page.
2. **Sidebar**: Transforms to Drawer/Sheet on mobile, covers content properly, closes after selection, works in RTL/LTR.
3. **Header**: Elements must not overlap. Long titles must not break layout. Language/Notifications/Profile must be accessible.
4. **Cards/KPIs**: Collapse to 1 column or appropriate grid. No clipped numbers/text. No fixed widths that break the screen.
5. **Tables**: Use responsive cards or internal horizontal scroll. Critical columns remain visible or accessible.
6. **Dialogs/Sheets**: Mobile-appropriate `max-width`, `max-height` with internal scroll. Buttons remain on screen. Forms work with software keyboards. Full-screen dialog is acceptable for small screens.
7. **Forms**: Inputs span full width. Font size >= 16px to prevent iOS zoom. Error messages don't break layout. Date/select popovers stay within viewport.
8. **Touch Targets**: Important buttons/icons >= 44x44 CSS pixels. Functionality must not rely solely on hover.
9. **Charts**: Use `ResponsiveContainer`. Labels/tooltips stay within screen. Use fallback or text summary if space is too tight.
10. **Safe Areas**: Use `safe-area-inset` for sticky top/bottom elements on iPhones.
11. **Orientation**: Test Portrait and Landscape for dialogs/navigation.

## C. Automated Testing / Final Report

Before declaring completion:
- **Playwright Tests**: Must be run across pages (English desktop, Arabic desktop, English mobile, Arabic mobile).
- **Checks**: 0 horizontal overflow, 0 console errors, 0 hydration errors, 0 failed network requests, 0 untranslated keys, dialogs within viewport, RTL direction correct.
- Provide a final report listing tested pages, viewports, number of hardcoded strings fixed, overflow issues fixed, and location of screenshots/traces.
