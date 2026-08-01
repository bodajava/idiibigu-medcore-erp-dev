<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Actions\RBAC\AssignRoleAction;
use App\Enums\MembershipStatus;
use App\Models\Admission;
use App\Models\Bed;
use App\Models\Company;
use App\Models\CompanyMembership;
use App\Models\Patient;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Room;
use App\Models\User;
use App\Models\Ward;
use App\Services\Tenant\TenantContext;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdmissionsRoomsNursingTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Company $company;

    protected function setUp(): void
    {
        parent::setUp();

        $this->company = Company::factory()->create();
        $this->user = User::factory()->create();

        $membership = CompanyMembership::factory()->create([
            'user_id' => $this->user->id,
            'company_id' => $this->company->id,
            'status' => MembershipStatus::Active,
        ]);

        $role = Role::factory()->create([
            'company_id' => $this->company->id,
            'name' => 'Admin',
            'is_system' => false,
        ]);

        $permissionCodes = [
            'rooms.view', 'rooms.manage', 'beds.assign',
            'admissions.view', 'admissions.create', 'admissions.transfer', 'admissions.discharge',
            'nursing.vitals.view', 'nursing.vitals.create',
            'nursing.notes.view', 'nursing.notes.create',
            'nursing.care-plans.view', 'nursing.care-plans.manage',
            'maintenance.view', 'maintenance.manage',
        ];

        foreach ($permissionCodes as $code) {
            $perm = Permission::firstOrCreate(
                ['code' => $code],
                ['name' => $code, 'module' => 'test', 'description' => 'test']
            );
            $role->permissions()->attach($perm->id);
        }

        (new AssignRoleAction)->execute($this->user, $membership, $role);
    }

    private function actingAsTenantUser(): self
    {
        $context = app(TenantContext::class);
        $context->setCompany($this->company);

        return $this->actingAs($this->user);
    }

    public function test_ward_room_bed_creation_and_listing(): void
    {
        $ward = Ward::create([
            'company_id' => $this->company->id,
            'code' => 'WARD-A',
            'name' => 'General Ward A',
            'type' => 'general',
            'floor' => 1,
            'capacity' => 10,
        ]);

        $room = Room::create([
            'company_id' => $this->company->id,
            'ward_id' => $ward->id,
            'code' => 'ROOM-101',
            'name' => 'Room 101',
            'room_type' => 'ipd',
            'floor' => 1,
            'capacity' => 2,
            'daily_rate' => 500.00,
        ]);

        $bed = Bed::create([
            'company_id' => $this->company->id,
            'ward_id' => $ward->id,
            'room_id' => $room->id,
            'code' => 'BED-101A',
            'label' => 'Bed 101-A',
            'bed_type' => 'standard',
            'status' => 'available',
        ]);

        $response = $this->actingAsTenantUser()->getJson('/api/v1/rooms');
        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data');
    }

    public function test_patient_admission_and_bed_assignment_flow(): void
    {
        $patient = Patient::factory()->create(['company_id' => $this->company->id]);

        $ward = Ward::create([
            'company_id' => $this->company->id,
            'code' => 'WARD-B',
            'name' => 'General Ward B',
        ]);

        $room = Room::create([
            'company_id' => $this->company->id,
            'ward_id' => $ward->id,
            'code' => 'ROOM-201',
            'name' => 'Room 201',
        ]);

        $bed1 = Bed::create([
            'company_id' => $this->company->id,
            'ward_id' => $ward->id,
            'room_id' => $room->id,
            'code' => 'BED-201A',
            'label' => 'Bed 201-A',
            'status' => 'available',
        ]);

        $bed2 = Bed::create([
            'company_id' => $this->company->id,
            'ward_id' => $ward->id,
            'room_id' => $room->id,
            'code' => 'BED-201B',
            'label' => 'Bed 201-B',
            'status' => 'available',
        ]);

        // 1. Admit patient
        $response = $this->actingAsTenantUser()->postJson('/api/v1/admissions', [
            'patient_id' => $patient->id,
            'bed_id' => $bed1->id,
            'reason' => 'Severe pneumonia treatment',
            'admission_type' => 'inpatient',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'admitted');

        $this->assertEquals('occupied', $bed1->fresh()->status);
        $admissionUuid = $response->json('data.uuid');

        // 2. Reject duplicate admission
        $dupResponse = $this->actingAsTenantUser()->postJson('/api/v1/admissions', [
            'patient_id' => $patient->id,
            'reason' => 'Another admission',
        ]);
        $dupResponse->assertStatus(409)
            ->assertJsonPath('error.code', 'PATIENT_ALREADY_ADMITTED');

        // 3. Transfer patient to bed2
        $transferResp = $this->actingAsTenantUser()->postJson("/api/v1/admissions/{$admissionUuid}/transfer", [
            'bed_id' => $bed2->id,
            'reason' => 'Patient requested window bed',
        ]);
        $transferResp->assertStatus(200);

        $this->assertEquals('available', $bed1->fresh()->status);
        $this->assertEquals('occupied', $bed2->fresh()->status);

        // 4. Record vitals
        $vitalsResp = $this->actingAsTenantUser()->postJson("/api/v1/admissions/{$admissionUuid}/vitals", [
            'temperature' => 37.5,
            'pulse' => 78,
            'systolic_bp' => 120,
            'diastolic_bp' => 80,
            'oxygen_saturation' => 98,
        ]);
        $vitalsResp->assertStatus(201);

        // 5. Discharge patient
        $dischargeResp = $this->actingAsTenantUser()->postJson("/api/v1/admissions/{$admissionUuid}/discharge", [
            'notes' => 'Recovered successfully',
        ]);
        $dischargeResp->assertStatus(200);

        $this->assertEquals('available', $bed2->fresh()->status);
        $this->assertEquals('discharged', Admission::where('uuid', $admissionUuid)->first()->status);
    }
}
