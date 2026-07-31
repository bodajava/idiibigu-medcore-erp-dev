<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Actions\RBAC\AssignRoleAction;
use App\Enums\MembershipStatus;
use App\Enums\PrescriptionStatus;
use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyMembership;
use App\Models\Doctor;
use App\Models\Medication;
use App\Models\MedicationBatch;
use App\Models\Patient;
use App\Models\Permission;
use App\Models\Prescription;
use App\Models\Role;
use App\Models\User;
use App\Services\Tenant\TenantContext;
use Database\Seeders\PermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class PharmacyFlowTest extends TestCase
{
    use RefreshDatabase;

    private Company $company;

    private Branch $branch;

    private User $pharmacist;

    private Patient $patient;

    private Doctor $doctor;

    private Medication $amoxicillin;

    private MedicationBatch $batch;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PermissionSeeder::class);

        $this->company = Company::factory()->create(['code' => 'PHARM-CO', 'name' => 'Pharmacy Test Company']);
        $this->branch = Branch::factory()->create(['company_id' => $this->company->id, 'name' => 'Main Pharmacy Branch']);

        $this->pharmacist = User::factory()->create();
        $membership = CompanyMembership::factory()->create([
            'user_id' => $this->pharmacist->id,
            'company_id' => $this->company->id,
            'status' => MembershipStatus::Active,
            'is_owner' => true,
        ]);

        $role = Role::factory()->create([
            'company_id' => $this->company->id,
            'name' => 'Pharmacist',
        ]);

        $permissions = [
            'pharmacy.view',
            'pharmacy.medications.manage',
            'pharmacy.inventory.manage',
            'pharmacy.prescriptions.create',
            'pharmacy.dispense',
            'pharmacy.controlled.dispense',
        ];

        foreach ($permissions as $code) {
            $permission = Permission::firstOrCreate(
                ['code' => $code],
                ['name' => $code, 'module' => 'pharmacy', 'description' => $code]
            );
            $role->permissions()->attach($permission->id);
        }

        (new AssignRoleAction)->execute($this->pharmacist, $membership, $role);

        $context = app(TenantContext::class);
        $context->setCompany($this->company);
        $context->setBranch($this->branch);

        $this->patient = Patient::factory()->create(['company_id' => $this->company->id]);
        $this->doctor = Doctor::factory()->create(['company_id' => $this->company->id]);

        $this->amoxicillin = Medication::create([
            'uuid' => (string) Str::uuid(),
            'company_id' => $this->company->id,
            'sku' => 'SKU-AMX-500',
            'brand_name' => 'Amoxil 500mg',
            'generic_name' => 'Amoxicillin',
            'dosage_form' => 'Capsule',
            'strength' => '500mg',
            'unit' => 'capsule',
            'controlled_substance' => false,
            'status' => 'active',
        ]);

        $this->batch = MedicationBatch::create([
            'uuid' => (string) Str::uuid(),
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'medication_id' => $this->amoxicillin->id,
            'batch_number' => 'BATCH-AMX-001',
            'quantity_received' => '100.000',
            'quantity_available' => '100.000',
            'expiry_date' => now()->addYear()->toDateString(),
            'received_at' => now(),
        ]);
    }

    private function withTenantContext(User $user): self
    {
        return $this->actingAs($user)->withHeaders([
            'X-Company-ID' => $this->company->uuid,
            'X-Branch-ID' => $this->branch->uuid,
        ]);
    }

    public function test_full_pharmacy_prescription_and_dispensing_lifecycle(): void
    {
        // 1. Create Prescription
        $prescriptionData = [
            'patient_uuid' => $this->patient->uuid,
            'doctor_uuid' => $this->doctor->uuid,
            'notes' => 'Take after meals',
            'items' => [
                [
                    'medication_uuid' => $this->amoxicillin->uuid,
                    'dosage' => '500mg',
                    'frequency' => 'Three times daily',
                    'duration' => '7 days',
                    'quantity' => 21,
                    'instructions' => 'Finish full course',
                ],
            ],
        ];

        $response = $this->withTenantContext($this->pharmacist)
            ->postJson('/api/v1/pharmacy/prescriptions', $prescriptionData);

        $response->assertCreated()
            ->assertJsonPath('data.status', PrescriptionStatus::Active->value);

        $prescriptionUuid = $response->json('data.uuid');
        $prescription = Prescription::query()->where('uuid', $prescriptionUuid)->firstOrFail();
        $this->assertCount(1, $prescription->items);
        $prescriptionItemId = $prescription->items[0]->id;

        // 2. Dispense Medication
        $dispenseData = [
            'items' => [
                [
                    'prescription_item_id' => $prescriptionItemId,
                    'quantity_dispensed' => 21,
                ],
            ],
        ];

        $dispenseResponse = $this->withTenantContext($this->pharmacist)
            ->postJson("/api/v1/pharmacy/prescriptions/{$prescriptionUuid}/dispense", $dispenseData);

        $dispenseResponse->assertCreated()
            ->assertJsonPath('data.status', 'completed');

        // Check stock decreased
        $this->batch->refresh();
        $this->assertEquals('79.000', $this->batch->quantity_available);

        // Check stock movement record
        $this->assertDatabaseHas('stock_movements', [
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'medication_id' => $this->amoxicillin->id,
            'quantity' => '-21.000',
        ]);

        // Prescription completed
        $prescription->refresh();
        $this->assertSame(PrescriptionStatus::Completed, $prescription->status);
    }

    public function test_insufficient_stock_rejection(): void
    {
        $prescriptionData = [
            'patient_uuid' => $this->patient->uuid,
            'doctor_uuid' => $this->doctor->uuid,
            'items' => [
                [
                    'medication_uuid' => $this->amoxicillin->uuid,
                    'dosage' => '500mg',
                    'frequency' => 'Daily',
                    'duration' => '30 days',
                    'quantity' => 150,
                ],
            ],
        ];

        $response = $this->withTenantContext($this->pharmacist)
            ->postJson('/api/v1/pharmacy/prescriptions', $prescriptionData);
        $prescriptionUuid = $response->json('data.uuid');
        $prescription = Prescription::query()->where('uuid', $prescriptionUuid)->firstOrFail();

        $dispenseData = [
            'branch_uuid' => $this->branch->uuid,
            'items' => [
                [
                    'prescription_item_id' => $prescription->items[0]->id,
                    'quantity_dispensed' => 150,
                ],
            ],
        ];

        $this->withTenantContext($this->pharmacist)
            ->postJson("/api/v1/pharmacy/prescriptions/{$prescriptionUuid}/dispense", $dispenseData)
            ->assertStatus(422)
            ->assertJsonPath('error.code', 'PHARMACY_INSUFFICIENT_STOCK');
    }

    public function test_cross_tenant_prescription_isolation(): void
    {
        $otherCompany = Company::factory()->create();
        $otherPatient = Patient::factory()->create(['company_id' => $otherCompany->id]);

        $prescriptionData = [
            'patient_uuid' => $otherPatient->uuid,
            'items' => [
                [
                    'medication_uuid' => $this->amoxicillin->uuid,
                    'dosage' => '500mg',
                    'frequency' => 'Daily',
                    'duration' => '5 days',
                    'quantity' => 5,
                ],
            ],
        ];

        $this->withTenantContext($this->pharmacist)
            ->postJson('/api/v1/pharmacy/prescriptions', $prescriptionData)
            ->assertStatus(404);
    }
}
