# مراجعة مشروع MedCore ERP مقابل مرجع idiibi

تاريخ المراجعة: 2026-07-29

## الحكم التنفيذي

المشروع الحالي نموذج واجهات تفاعلي جيد، وليس بعد منصة HIS / EMR / ERP مؤسسية مكتملة. الواجهة تغطي عددًا كبيرًا من أسماء الوحدات المطلوبة، لكن معظم العمليات الطبية والإدارية العميقة غير ممثلة في قاعدة البيانات أو الـAPI، وبعض الشاشات تعتمد على بيانات تجريبية عند خلو قاعدة البيانات أو فشلها.

## الموجود حاليًا

- Next.js 16، React 19، TypeScript، Tailwind وshadcn/ui.
- واجهات عربية/إنجليزية وRTL/LTR ووضع فاتح/داكن.
- Dashboard ووحدات Patients, Doctors, Appointments, Prescriptions, Laboratory, Pharmacy, Billing, Rooms, Nursing, HR, CRM, Accounting, Reports, AI, Settings, Notifications وTelemedicine.
- Prisma مع SQLite و15 model فقط.
- 16 API route تشمل عمليات محدودة للمرضى والمواعيد والأطباء والوصفات والمعمل والفوترة والمستخدمين والأدوار.
- Dialogs لإنشاء مريض وموعد ووصفة وطلب معمل وفاتورة وإعادة طلب دواء.
- PWA أولية، PDF/CSV/QR/Barcode utilities، وسجل Audit أولي.

## فجوات حرجة في الأساس التقني

1. الصفحة الجذرية `src/app/page.tsx` Client Component وتستورد جميع الوحدات؛ لا توجد حدود Server/Client سليمة ولا routing حقيقي لكل مورد.
2. يوجد 79 ملفًا يحمل `use client`، ما يرفع حجم JavaScript ويمنع الاستفادة الصحيحة من Server Components.
3. `noImplicitAny` مضبوط على `false`، مع استعمالات فعلية لـ`any` و`unknown` وtype assertions غير آمنة.
4. لا توجد طبقة DTO مشتركة أو schemas موحدة بين الواجهة والـAPI.
5. لا يوجد استعمال فعلي لـZod في طلبات الـAPI أو النماذج رغم وجود الحزمة.
6. `request.json()` يعامل كبيانات موثوقة، ثم تستخدم الحقول مباشرة في Prisma.
7. لا يوجد error contract أو pagination/filter contract موحد.
8. لا توجد اختبارات Unit/Integration/E2E داخل التطبيق.
9. لا توجد migrations ظاهرة، OpenAPI، Docker، CI/CD، monitoring أو backup/restore.
10. الحزم غير مثبتة حاليًا؛ لذلك lint/build/typecheck لا تعمل من checkout الحالي.

## مخاطر الأمان والبيانات

- كلمات المرور مخزنة وتقارن كنص صريح.
- حالة تسجيل الدخول محفوظة في Zustand، ولا توجد session آمنة أو cookie موثقة.
- لا يوجد middleware يحمي المسارات أو يطبق RBAC.
- المستخدم غير مرتبط فعليًا بشركة وفرع، ولذلك tenant isolation غير مطبق.
- كثير من استعلامات Prisma بلا `companyId` أو `branchId`.
- API إنشاء البيانات يستخدم `companyId || "default"`، وقد يفشل بعلاقة غير موجودة أو يخلط سياق الشركات.
- endpoints إدارية حساسة مثل seed/users/roles/audit لا يظهر عليها authorization مؤسسي.
- الأخطاء قد تعيد `details` داخل الاستجابة.
- Audit log أولي وغير شامل، ولا يضمن actor/tenant/branch أو سلامة السجل.

## فجوات قاعدة البيانات مقارنة بالمرجع

المفقود أو غير المصمم بعمق يشمل:

- Tenants/plans/licenses/module configuration.
- Departments, facilities, warehouses، وربط كل سجل بالفرع.
- Encounters, SOAP notes, diagnoses, ICD-10, procedures, vitals, consents, attachments.
- Allergies/chronic diseases كجداول علائقية بدل JSON strings.
- Queues, schedules, reminders وwalk-in workflow.
- Medication catalog/batches/stock movements/purchases/suppliers/returns/POS.
- Lab specimens, barcodes, test definitions, reference ranges, result approval chain.
- RIS, radiology orders, studies, PACS/DICOM والتقارير.
- Insurance companies, policies, pre-authorizations, claims, denials/resubmissions.
- Payments, refunds, installments, price lists, taxes والمحاسبة المزدوجة.
- Admissions, beds, transfers, discharge, MAR, care plans وshift handover.
- HR attendance, shifts, payroll, contracts, recruitment, training, appraisal.
- CRM communication history, campaigns, tickets, complaints, loyalty/referrals.
- Workflow rules, triggers, conditions, actions, escalations وexecution logs.
- Notification templates/deliveries/preferences/channels.
- Patient/doctor/nursing portals وoffline sync.

## مطابقة الوحدات

- موجودة كواجهة أولية: Dashboard، Patients، Appointments، Doctors، Prescriptions، Laboratory، Pharmacy، Billing، Rooms، Nursing، HR، CRM، Accounting، Reports، AI، Settings.
- موجودة جزئيًا جدًا: Auth، RBAC، Audit، Telemedicine، Notifications، PWA، printing/export.
- غير موجودة فعليًا: RIS/PACS، Inventory & Purchasing المؤسسي، Insurance Claims، Admissions/Discharge الكامل، Workflow Builder، Installer، Multi-tenant administration، portals، mobile/desktop، integrations، OpenAPI.

## ترتيب التنفيذ المقترح

### المرحلة 0 — تثبيت خط الجودة

- تثبيت الحزم وتوحيد package manager.
- تفعيل `noImplicitAny`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- منع `any` و`unknown` عبر ESLint، مع قاعدة تعامل typed مع الأخطاء.
- إضافة typecheck/lint/test/build إلى CI.

### المرحلة 1 — إعادة بناء الأساس

- App Router حقيقي وServer Components افتراضيًا.
- `use client` فقط عند state/effects/browser APIs/event handlers.
- PostgreSQL أو MariaDB للإنتاج مع migrations.
- Auth آمن، password hashing، server sessions، middleware، RBAC/permissions.
- Tenant/branch context إجباري في كل query وmutation.
- packages مشتركة: domain types، Zod schemas، DTOs وAPI contracts.

### المرحلة 2 — Medical MVP

- Patients + EMR timeline.
- Appointments/schedules/queues.
- Encounters/SOAP/vitals/diagnoses/procedures.
- Prescriptions مع medication safety.
- Billing/payments الأساسية.

### المرحلة 3 — الوحدات المساندة

- LIS كامل، ثم RIS/PACS-ready.
- Pharmacy + inventory + purchasing.
- Insurance claims.
- Admissions/rooms/nursing/MAR.

### المرحلة 4 — ERP والمنصة

- Accounting، HR، CRM، workflows، notifications، reporting.
- Installer، module flags، white label، subscriptions.
- Patient/doctor/nurse portals والتكاملات.

### المرحلة 5 — الاعتمادية

- Unit/Integration/E2E/security/load/accessibility tests.
- OpenAPI، Docker، CI/CD، observability، backups وdisaster recovery.

## متغيرات البيئة المتوقعة

الملف الحالي يحتوي `DATABASE_URL` فقط. الأساس المقترح يحتاج على الأقل:

- `DATABASE_URL`
- `AUTH_SECRET`
- `APP_URL`
- `REDIS_URL`
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`
- مفاتيح SMS وWhatsApp وPush حسب المزود المختار
- مفاتيح AI حسب المزود المختار
- `ENCRYPTION_KEY`
- إعدادات monitoring/error tracking

لا ينبغي إضافة قيم حقيقية إلى Git، بل توفير `.env.example` موثق والتحقق منها عند بدء التطبيق.
