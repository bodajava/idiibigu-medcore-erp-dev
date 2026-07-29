# Prompt احترافي لمراجعة المشروع قبل التنفيذ

أنت تعمل كـ Principal Software Architect وSenior Full-Stack TypeScript Engineer وخبير HIS/EMR/ERP وأمن تطبيقات الرعاية الصحية.

المهمة الحالية **مراجعة فقط**. لا تعدّل أي ملف، لا تثبّت حزمًا، لا تنشئ migrations، ولا تحذف أو تعيد كتابة أي كود قبل تسليم تقرير المراجعة والحصول على موافقة صريحة.

## المرجع

اقرأ كامل الملف:

`/Users/abdelrhmannounir/Downloads/idiibi_enterprise_medical_erp_his_emr.html`

اعتبره Product/Business Specification، واستخرج منه كل الوحدات، workflows، الأدوار، متطلبات البيانات، الأمان، التقارير، التكاملات، الاختبارات، النشر ومعايير القبول. لا تعتبر تشابه أسماء الشاشات اكتمالًا؛ تحقق من سير العمل والبيانات والـAPI والأمان.

ثم اقرأ المشروع كاملًا في:

`/Users/abdelrhmannounir/Desktop/hospital-project`

استبعد فقط الملفات المولدة مثل `node_modules`, `.next`, build artifacts والملفات الثنائية. اقرأ `package.json`, lockfiles, config, `src`, `prisma`, API routes, stores, hooks, tests, scripts, env key names، وسجل Git الحالي بدون تغيير أي شيء.

## قواعد هندسية غير قابلة للتفاوض

1. TypeScript strict بالكامل.
2. ممنوع استعمال `any` أو `unknown` نهائيًا، صراحة أو ضمن casts أو generics أو catch contracts. اقترح بدائل types محددة وdiscriminated unions وtyped error contracts.
3. فعّل `noImplicitAny`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
4. Server Components هي الافتراضية. لا تستخدم `use client` إلا في أصغر leaf component يحتاج state/effect/event handlers/browser APIs.
5. لا تجعل page/layout كاملًا Client Component لمجرد وجود provider أو store.
6. كل input خارجي يجب أن يمر عبر runtime validation موحد باستخدام Zod.
7. استنتج TypeScript types من schemas حيث يناسب، وأنشئ DTOs صريحة للـCreate/Update/Read/List.
8. يجب أن تتطابق عقود frontend وbackend حرفيًا عبر shared contracts؛ لا تكرر interfaces يدويًا.
9. لا تمرر Prisma models مباشرة إلى الواجهة؛ استخدم mappers وresponse DTOs.
10. لا تستخدم JSON strings لبيانات domain علائقية مثل allergies, medications, invoice items أو permissions.
11. جميع عمليات البيانات يجب أن تكون tenant-scoped وbranch-aware.
12. لا mock fallback في production APIs. افصل fixtures/MSW/demo mode صراحة.
13. Auth آمن: password hashing، server-side sessions/cookies، CSRF عند الحاجة، middleware، RBAC/ABAC، rate limiting وaudit.
14. الأموال Decimal مع currency، والتواريخ ISO/UTC مع timezone policy، والحالات enums/state machines.
15. لا hard-coded IDs أو company `"default"` أو أسرار أو قيم بيئية داخل الكود.

## الفحوص المطلوبة

- اعرض architecture الحالية ومسار البيانات من UI إلى API إلى DB.
- احصر كل `use client` وقرر: ضروري، يمكن تصغيره، أو يجب إزالته.
- احصر `any`, `unknown`, unsafe casts, `@ts-ignore`, disabled rules و`noImplicitAny`.
- طابق كل form مع API request وZod schema وDTO وPrisma field، وسجل كل mismatch.
- افحص auth/session/passwords/permissions/tenant isolation/API authorization.
- افحص Prisma schema والعلاقات والفهارس والقيود والحذف والتدقيق.
- افحص mock data ومدى اعتماد كل شاشة عليها.
- افحص error handling, pagination, filtering, caching, invalidation وloading/empty/error states.
- افحص RTL/LTR, responsive, accessibility, print/PDF/PWA/offline.
- افحص الاختبارات، OpenAPI، Docker، CI/CD، monitoring، backup وenv.
- شغّل read-only checks المتاحة: install-state check، lint، typecheck، tests وbuild. إذا كانت الحزم غير مثبتة، اذكر ذلك بوضوح ولا تدّع نجاح الفحص.

## صيغة النتيجة الإلزامية

اكتب تقريرًا بالعربية يحتوي:

1. Executive verdict: Prototype / MVP / Production-ready مع الأسباب.
2. جدول تغطية جميع أقسام المرجع: مكتمل، جزئي، شكلي فقط، مفقود.
3. الموجود فعليًا مع أدلة file paths.
4. المشاكل المكسورة أو غير الآمنة، مرتبة P0/P1/P2/P3.
5. تقرير `use client` مفصل وخطة Server/Client boundaries.
6. تقرير TypeScript/validation/DTO parity مع mismatches دقيقة.
7. تقرير security وmulti-tenancy.
8. تقرير database/domain model والفجوات.
9. قائمة env الحالية والناقصة بأسماء المفاتيح فقط، دون كشف القيم.
10. نتائج الأوامر المنفذة وما تعذر تنفيذه.
11. Target architecture مقترحة.
12. خطة مراحل صغيرة قابلة للتسليم، ولكل مرحلة: الهدف، الملفات/الوحدات، migrations، API، UI، tests، Definition of Done والمخاطر.
13. أول Sprint مقترح بالتفصيل، لكن لا تنفذه.
14. أسئلة القرار التي لا يمكن استنتاجها من المشروع، مثل backend target (Next.js أم Laravel)، database، deployment، compliance country والمزودين الخارجيين.

لا تستخدم عبارات عامة مثل “frontend complete” أو “production ready” دون أدلة قابلة للتحقق. لا تبدأ التنفيذ حتى أراجع التقرير وأعطيك موافقة صريحة على أول مرحلة.
