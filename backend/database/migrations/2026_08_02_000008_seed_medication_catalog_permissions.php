<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Registers the Phase 2-G medication catalog permissions.
 *
 * This is an additive, idempotent data migration (not a seeder): it inserts
 * the new permission codes if missing and attaches them to any system admin
 * role that already carries the full permission set, so development and
 * existing installations remain functional without running seeders.
 */
return new class extends Migration
{
    private const PERMISSIONS = [
        ['medication-catalog.view', 'View Medication Catalog', 'رؤية كتالوج الأدوية', 'pharmacy', 'View the global medication master catalog'],
        ['medication-catalog.manage', 'Manage Medication Catalog', 'إدارة كتالوج الأدوية', 'pharmacy', 'Manage global medication catalog items and sectors'],
        ['medication-imports.view', 'View Medication Imports', 'رؤية عمليات استيراد الأدوية', 'pharmacy', 'View medication import jobs and progress'],
        ['medication-imports.create', 'Create Medication Imports', 'إنشاء عمليات استيراد الأدوية', 'pharmacy', 'Upload files and create medication import jobs'],
        ['medication-imports.execute', 'Execute Medication Imports', 'تنفيذ عمليات استيراد الأدوية', 'pharmacy', 'Confirm and run medication imports'],
        ['medication-imports.cancel', 'Cancel Medication Imports', 'إلغاء عمليات استيراد الأدوية', 'pharmacy', 'Cancel or pause running medication imports'],
        ['medication-imports.download-errors', 'Download Import Error Reports', 'تنزيل تقارير أخطاء الاستيراد', 'pharmacy', 'Download sanitized import error reports'],
        ['medication-sectors.manage', 'Manage Medication Sectors', 'إدارة قطاعات الأدوية', 'pharmacy', 'Assign catalog items to pharmacy, clinic and hospital sectors'],
        ['company-medications.manage', 'Manage Company Medications', 'إدارة أدوية الشركة', 'pharmacy', 'Activate catalog items as company medications'],
    ];

    public function up(): void
    {
        $now = now();

        foreach (self::PERMISSIONS as [$code, $name, $nameAr, $module, $description]) {
            DB::table('permissions')->insertOrIgnore([
                'code' => $code,
                'name' => $name,
                'name_ar' => $nameAr,
                'module' => $module,
                'description' => $description,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        // Attach the new permissions to system admin roles so administrators
        // keep full access without re-running any seeder.
        $codes = array_column(self::PERMISSIONS, 0);
        $roleIds = DB::table('roles')
            ->where('is_system', true)
            ->where('slug', 'admin')
            ->pluck('id');

        foreach ($roleIds as $roleId) {
            $permissionIds = DB::table('permissions')
                ->whereIn('code', $codes)
                ->pluck('id');

            foreach ($permissionIds as $permissionId) {
                DB::table('permission_role')->insertOrIgnore([
                    'role_id' => $roleId,
                    'permission_id' => $permissionId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        $codes = array_column(self::PERMISSIONS, 0);

        DB::table('permissions')->whereIn('code', $codes)->delete();
    }
};
