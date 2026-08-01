<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\BranchStatus;
use App\Enums\CompanyStatus;
use App\Enums\MembershipStatus;
use App\Enums\UserStatus;
use App\Models\Bed;
use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyMembership;
use App\Models\CompanyUserRole;
use App\Models\Patient;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Room;
use App\Models\User;
use App\Models\Ward;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(PermissionSeeder::class);

        $company = Company::firstOrCreate(
            ['code' => 'DEMO'],
            [
                'uuid' => (string) Str::uuid(),
                'name' => 'MedCore Demo Hospital',
                'legal_name' => 'MedCore Demo Hospital LLC',
                'status' => CompanyStatus::Active,
                'locale' => 'en',
                'currency' => 'SAR',
            ],
        );

        $branch = Branch::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'MAIN'],
            [
                'uuid' => (string) Str::uuid(),
                'name' => 'Main Branch',
                'status' => BranchStatus::Active,
                'is_main' => true,
            ],
        );

        $user = User::firstOrCreate(
            ['email' => 'admin@medcore.local'],
            [
                'uuid' => (string) Str::uuid(),
                'name' => 'System Administrator',
                'password' => Hash::make('MedCore@2026!'),
                'status' => UserStatus::Active,
                'email_verified_at' => now(),
            ],
        );

        $membership = CompanyMembership::firstOrCreate(
            ['company_id' => $company->id, 'user_id' => $user->id],
            [
                'status' => MembershipStatus::Active,
                'is_owner' => true,
                'joined_at' => now(),
            ],
        );

        $role = Role::firstOrCreate(
            ['company_id' => $company->id, 'slug' => 'super-admin'],
            [
                'uuid' => (string) Str::uuid(),
                'name' => 'Super Admin',
                'description' => 'Full system access',
                'is_system' => true,
            ],
        );
        $role->permissions()->sync(Permission::query()->pluck('id'));

        CompanyUserRole::firstOrCreate(
            ['company_user_id' => $membership->id, 'role_id' => $role->id],
        );

        $general = Ward::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'W-GEN'],
            [
                'uuid' => (string) Str::uuid(),
                'name' => 'General Ward',
                'type' => 'general',
                'floor' => 1,
                'capacity' => 8,
                'status' => 'active',
                'branch_id' => $branch->id,
            ],
        );

        $icu = Ward::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'W-ICU'],
            [
                'uuid' => (string) Str::uuid(),
                'name' => 'Intensive Care',
                'type' => 'icu',
                'floor' => 2,
                'capacity' => 4,
                'status' => 'active',
                'branch_id' => $branch->id,
            ],
        );

        foreach ([
            ['ward' => $general, 'code' => 'R-G1', 'name' => 'General Room 1', 'type' => 'ipd', 'capacity' => 2, 'beds' => ['B-101', 'B-102']],
            ['ward' => $general, 'code' => 'R-G2', 'name' => 'General Room 2', 'type' => 'ipd', 'capacity' => 2, 'beds' => ['B-103', 'B-104']],
            ['ward' => $icu, 'code' => 'R-I1', 'name' => 'ICU Bay 1', 'type' => 'icu', 'capacity' => 1, 'beds' => ['B-201']],
            ['ward' => $icu, 'code' => 'R-I2', 'name' => 'ICU Bay 2', 'type' => 'icu', 'capacity' => 1, 'beds' => ['B-202']],
        ] as $spec) {
            $room = Room::firstOrCreate(
                ['company_id' => $company->id, 'ward_id' => $spec['ward']->id, 'code' => $spec['code']],
                [
                    'uuid' => (string) Str::uuid(),
                    'name' => $spec['name'],
                    'room_type' => $spec['type'],
                    'floor' => $spec['ward']->floor,
                    'capacity' => $spec['capacity'],
                    'status' => 'available',
                    'branch_id' => $branch->id,
                ],
            );
            foreach ($spec['beds'] as $bedCode) {
                Bed::firstOrCreate(
                    ['company_id' => $company->id, 'room_id' => $room->id, 'code' => $bedCode],
                    [
                        'uuid' => (string) Str::uuid(),
                        'label' => $bedCode,
                        'bed_type' => 'standard',
                        'status' => 'available',
                        'branch_id' => $branch->id,
                        'ward_id' => $spec['ward']->id,
                    ],
                );
            }
        }

        $patients = [
            ['Ahmed Al-Harbi', 'ahmed.harbi@example.com', '0551000001'],
            ['Fatima Al-Qahtani', 'fatima.qahtani@example.com', '0551000002'],
            ['Omar Al-Shehri', 'omar.shehri@example.com', '0551000003'],
        ];

        foreach ($patients as $index => [$name, $email, $phone]) {
            Patient::firstOrCreate(
                ['company_id' => $company->id, 'medical_record_number' => 'MRN-'.str_pad((string) ($index + 1), 4, '0', STR_PAD_LEFT)],
                [
                    'uuid' => (string) Str::uuid(),
                    'name' => $name,
                    'gender' => $index === 1 ? 'female' : 'male',
                    'phone' => $phone,
                    'email' => $email,
                    'date_of_birth' => now()->subYears(30 + $index),
                    'status' => 'active',
                    'branch_id' => $branch->id,
                ],
            );
        }
    }
}
