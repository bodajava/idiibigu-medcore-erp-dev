<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            ['code' => 'users.view', 'name' => 'View Users', 'module' => 'users', 'description' => 'View list and details of users'],
            ['code' => 'users.create', 'name' => 'Create Users', 'module' => 'users', 'description' => 'Create new users'],
            ['code' => 'users.update', 'name' => 'Update Users', 'module' => 'users', 'description' => 'Edit existing users'],
            ['code' => 'users.delete', 'name' => 'Delete Users', 'module' => 'users', 'description' => 'Delete users'],

            ['code' => 'roles.manage', 'name' => 'Manage Roles', 'module' => 'roles', 'description' => 'Create, update, and delete roles'],

            ['code' => 'branches.view', 'name' => 'View Branches', 'module' => 'branches', 'description' => 'View list and details of branches'],
            ['code' => 'branches.manage', 'name' => 'Manage Branches', 'module' => 'branches', 'description' => 'Create, update, and delete branches'],

            ['code' => 'companies.view', 'name' => 'View Company', 'module' => 'companies', 'description' => 'View company information and settings'],
            ['code' => 'companies.edit', 'name' => 'Edit Company', 'module' => 'companies', 'description' => 'Edit company information and settings'],

            ['code' => 'patients.view', 'name' => 'View Patients', 'module' => 'patients', 'description' => 'View list and details of patients'],
            ['code' => 'patients.create', 'name' => 'Create Patients', 'module' => 'patients', 'description' => 'Register new patients'],
            ['code' => 'patients.update', 'name' => 'Update Patients', 'module' => 'patients', 'description' => 'Edit patient information'],
            ['code' => 'patients.delete', 'name' => 'Delete Patients', 'module' => 'patients', 'description' => 'Delete patient records'],

            ['code' => 'appointments.view', 'name' => 'View Appointments', 'module' => 'appointments', 'description' => 'View appointments and schedules'],
            ['code' => 'appointments.create', 'name' => 'Create Appointments', 'module' => 'appointments', 'description' => 'Create new appointments'],
            ['code' => 'appointments.update', 'name' => 'Update Appointments', 'module' => 'appointments', 'description' => 'Reschedule or modify appointments'],
            ['code' => 'appointments.delete', 'name' => 'Delete Appointments', 'module' => 'appointments', 'description' => 'Delete appointments'],
            ['code' => 'appointments.cancel', 'name' => 'Cancel Appointments', 'module' => 'appointments', 'description' => 'Cancel appointments'],
            ['code' => 'appointments.check_in', 'name' => 'Check In Appointments', 'module' => 'appointments', 'description' => 'Check in patients for appointments'],
            ['code' => 'appointments.complete', 'name' => 'Complete Appointments', 'module' => 'appointments', 'description' => 'Mark appointments as completed'],

            ['code' => 'doctors.view', 'name' => 'View Doctors', 'module' => 'doctors', 'description' => 'View list and details of doctors'],
            ['code' => 'doctors.create', 'name' => 'Create Doctors', 'module' => 'doctors', 'description' => 'Add new doctors'],
            ['code' => 'doctors.update', 'name' => 'Update Doctors', 'module' => 'doctors', 'description' => 'Edit doctor information'],
            ['code' => 'doctors.delete', 'name' => 'Delete Doctors', 'module' => 'doctors', 'description' => 'Remove doctor records'],

            ['code' => 'prescriptions.view', 'name' => 'View Prescriptions', 'module' => 'prescriptions', 'description' => 'View prescriptions'],
            ['code' => 'prescriptions.create', 'name' => 'Create Prescriptions', 'module' => 'prescriptions', 'description' => 'Create new prescriptions'],
            ['code' => 'prescriptions.update', 'name' => 'Update Prescriptions', 'module' => 'prescriptions', 'description' => 'Edit existing prescriptions'],
            ['code' => 'prescriptions.delete', 'name' => 'Delete Prescriptions', 'module' => 'prescriptions', 'description' => 'Delete prescriptions'],

            ['code' => 'laboratory.view', 'name' => 'View Lab Results', 'module' => 'laboratory', 'description' => 'View laboratory test results'],
            ['code' => 'laboratory.create', 'name' => 'Create Lab Orders', 'module' => 'laboratory', 'description' => 'Create laboratory test orders'],
            ['code' => 'laboratory.update', 'name' => 'Update Lab Results', 'module' => 'laboratory', 'description' => 'Update laboratory results'],
            ['code' => 'laboratory.delete', 'name' => 'Delete Lab Records', 'module' => 'laboratory', 'description' => 'Delete laboratory records'],

            ['code' => 'pharmacy.view', 'name' => 'View Pharmacy', 'module' => 'pharmacy', 'description' => 'View pharmacy inventory and orders'],
            ['code' => 'pharmacy.create', 'name' => 'Create Pharmacy Orders', 'module' => 'pharmacy', 'description' => 'Create pharmacy orders'],
            ['code' => 'pharmacy.update', 'name' => 'Update Pharmacy', 'module' => 'pharmacy', 'description' => 'Update pharmacy records'],
            ['code' => 'pharmacy.delete', 'name' => 'Delete Pharmacy Records', 'module' => 'pharmacy', 'description' => 'Delete pharmacy records'],

            ['code' => 'billing.view', 'name' => 'View Billing', 'module' => 'billing', 'description' => 'View invoices and billing information'],
            ['code' => 'billing.create', 'name' => 'Create Invoices', 'module' => 'billing', 'description' => 'Create invoices'],
            ['code' => 'billing.update', 'name' => 'Update Billing', 'module' => 'billing', 'description' => 'Update billing information'],
            ['code' => 'billing.delete', 'name' => 'Delete Invoices', 'module' => 'billing', 'description' => 'Delete invoices'],

            ['code' => 'audit.view', 'name' => 'View Audit Log', 'module' => 'audit', 'description' => 'View audit trails and activity logs'],

            ['code' => 'settings.view', 'name' => 'View Settings', 'module' => 'settings', 'description' => 'View system settings'],
            ['code' => 'settings.edit', 'name' => 'Edit Settings', 'module' => 'settings', 'description' => 'Modify system settings'],
        ];

        Permission::insertOrIgnore($permissions);
    }
}
