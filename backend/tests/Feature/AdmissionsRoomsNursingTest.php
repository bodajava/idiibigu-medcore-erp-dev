<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Actions\RBAC\AssignRoleAction;
use App\Enums\MembershipStatus;
use App\Models\Admission;
use App\Models\Bed;
use App\Models\CarePlan;
use App\Models\Company;
use App\Models\CompanyMembership;
use App\Models\Patient;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Room;
use App\Models\RoomMaintenanceRequest;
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

    private User $otherUser;

    private Company $otherCompany;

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

        // Setup secondary tenant for multi-tenancy tests
        $this->otherCompany = Company::factory()->create();
        $this->otherUser = User::factory()->create();
        $otherMembership = CompanyMembership::factory()->create([
            'user_id' => $this->otherUser->id,
            'company_id' => $this->otherCompany->id,
            'status' => MembershipStatus::Active,
        ]);
        $otherRole = Role::factory()->create([
            'company_id' => $this->otherCompany->id,
            'name' => 'OtherAdmin',
            'is_system' => false,
        ]);
        foreach ($permissionCodes as $code) {
            $perm = Permission::firstOrCreate(['code' => $code], ['name' => $code, 'module' => 'test', 'description' => 'test']);
            $otherRole->permissions()->attach($perm->id);
        }
        (new AssignRoleAction)->execute($this->otherUser, $otherMembership, $otherRole);
    }

    private function actingAsTenantUser(): self
    {
        $context = app(TenantContext::class);
        $context->setCompany($this->company);

        return $this->actingAs($this->user);
    }

    private function actingAsOtherTenantUser(): self
    {
        $context = app(TenantContext::class);
        $context->setCompany($this->otherCompany);

        return $this->actingAs($this->otherUser);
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

        Bed::create([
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

        $ward = Ward::create(['company_id' => $this->company->id, 'code' => 'WARD-B', 'name' => 'General Ward B']);
        $room = Room::create(['company_id' => $this->company->id, 'ward_id' => $ward->id, 'code' => 'ROOM-201', 'name' => 'Room 201']);
        $bed1 = Bed::create(['company_id' => $this->company->id, 'ward_id' => $ward->id, 'room_id' => $room->id, 'code' => 'BED-201A', 'label' => 'Bed 201-A', 'status' => 'available']);
        $bed2 = Bed::create(['company_id' => $this->company->id, 'ward_id' => $ward->id, 'room_id' => $room->id, 'code' => 'BED-201B', 'label' => 'Bed 201-B', 'status' => 'available']);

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

    public function test_cross_tenant_bed_assignment_rejection(): void
    {
        $patient = Patient::factory()->create(['company_id' => $this->company->id]);
        $otherWard = Ward::create(['company_id' => $this->otherCompany->id, 'code' => 'WARD-OTHER', 'name' => 'Other Ward']);
        $otherRoom = Room::create(['company_id' => $this->otherCompany->id, 'ward_id' => $otherWard->id, 'code' => 'ROOM-OTHER', 'name' => 'Other Room']);
        $otherBed = Bed::create(['company_id' => $this->otherCompany->id, 'ward_id' => $otherWard->id, 'room_id' => $otherRoom->id, 'code' => 'BED-OTHER', 'label' => 'Other Bed', 'status' => 'available']);

        $response = $this->actingAsTenantUser()->postJson('/api/v1/admissions', [
            'patient_id' => $patient->id,
            'bed_id' => $otherBed->id,
            'reason' => 'Cross tenant attempt',
        ]);

        $response->assertStatus(403);
    }

    public function test_vitals_nursing_notes_rejected_after_discharge(): void
    {
        $patient = Patient::factory()->create(['company_id' => $this->company->id]);
        $admission = Admission::create([
            'company_id' => $this->company->id,
            'admission_number' => 'ADM-DISCHARGED-1',
            'patient_id' => $patient->id,
            'status' => 'discharged',
            'admitted_at' => now()->subDays(2),
            'discharged_at' => now()->subDay(),
            'reason' => 'Completed treatment',
            'created_by' => $this->user->id,
        ]);

        $vitalsResp = $this->actingAsTenantUser()->postJson("/api/v1/admissions/{$admission->uuid}/vitals", [
            'temperature' => 36.6,
            'pulse' => 70,
        ]);
        $vitalsResp->assertStatus(422)
            ->assertJsonPath('error.code', 'ADMISSION_NOT_ACTIVE');

        $notesResp = $this->actingAsTenantUser()->postJson("/api/v1/admissions/{$admission->uuid}/nursing-notes", [
            'note_type' => 'progress',
            'content' => 'Patient is doing fine post discharge',
        ]);
        $notesResp->assertStatus(422)
            ->assertJsonPath('error.code', 'ADMISSION_NOT_ACTIVE');
    }

    public function test_care_plan_creation_and_completion_lifecycle(): void
    {
        $patient = Patient::factory()->create(['company_id' => $this->company->id]);
        $admission = Admission::create([
            'company_id' => $this->company->id,
            'admission_number' => 'ADM-CARE-1',
            'patient_id' => $patient->id,
            'status' => 'admitted',
            'admitted_at' => now(),
            'reason' => 'Diabetes care',
            'created_by' => $this->user->id,
        ]);

        $createResp = $this->actingAsTenantUser()->postJson("/api/v1/admissions/{$admission->uuid}/care-plans", [
            'title' => 'Glucose Control Plan',
            'diagnosis_or_problem' => 'Type 2 Diabetes Mellitus',
            'goal' => 'Maintain fasting glucose < 130 mg/dL',
            'interventions' => 'Check blood glucose QID, administer insulin per sliding scale',
        ]);

        $createResp->assertStatus(201)
            ->assertJsonPath('data.status', 'active');

        $carePlanUuid = $createResp->json('data.uuid');

        $completeResp = $this->actingAsTenantUser()->postJson("/api/v1/care-plans/{$carePlanUuid}/complete", [
            'evaluation_notes' => 'Goal achieved before discharge',
        ]);

        $completeResp->assertStatus(200)
            ->assertJsonPath('data.status', 'completed');

        $this->assertEquals('completed', CarePlan::where('uuid', $carePlanUuid)->first()->status);
    }

    public function test_maintenance_request_locking_and_conflict_handling(): void
    {
        $ward = Ward::create(['company_id' => $this->company->id, 'code' => 'WARD-M', 'name' => 'Maint Ward']);
        $room = Room::create(['company_id' => $this->company->id, 'ward_id' => $ward->id, 'code' => 'ROOM-M1', 'name' => 'Maint Room']);
        $bed = Bed::create(['company_id' => $this->company->id, 'ward_id' => $ward->id, 'room_id' => $room->id, 'code' => 'BED-M1A', 'label' => 'Bed M1-A', 'status' => 'occupied']);

        $maint = RoomMaintenanceRequest::create([
            'company_id' => $this->company->id,
            'bed_id' => $bed->id,
            'description' => 'Fix bed motor',
            'priority' => 'high',
            'status' => 'requested',
            'requested_by' => $this->user->id,
            'requested_at' => now(),
        ]);

        // Attempt starting maintenance on occupied bed must fail with 409
        $startResp = $this->actingAsTenantUser()->postJson("/api/v1/maintenance-requests/{$maint->uuid}/start");
        $startResp->assertStatus(409)
            ->assertJsonPath('error.code', 'MAINTENANCE_CONFLICT');

        // Free bed and try again
        $bed->update(['status' => 'available']);
        $startResp2 = $this->actingAsTenantUser()->postJson("/api/v1/maintenance-requests/{$maint->uuid}/start");
        $startResp2->assertStatus(200)
            ->assertJsonPath('data.status', 'in_progress');

        $this->assertEquals('maintenance', $bed->fresh()->status);

        // Complete maintenance
        $compResp = $this->actingAsTenantUser()->postJson("/api/v1/maintenance-requests/{$maint->uuid}/complete", [
            'completion_notes' => 'Motor replaced successfully',
        ]);
        $compResp->assertStatus(200)
            ->assertJsonPath('data.status', 'completed');

        $this->assertEquals('available', $bed->fresh()->status);
    }
}
