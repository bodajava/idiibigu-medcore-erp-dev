<?php

declare(strict_types=1);

namespace App\Actions\Patient;

use App\Models\Patient;
use App\Models\User;
use App\Services\Tenant\TenantContext;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreatePatientAction
{
    public function __construct(private readonly TenantContext $tenantContext) {}

    public function execute(array $data, User $user): Patient
    {
        $companyUuid = $this->tenantContext->getCompanyUuid();
        if ($companyUuid === null) {
            throw new \RuntimeException('No tenant context.');
        }
        $company = $user->companies()->where('uuid', $companyUuid)->firstOrFail();

        return DB::transaction(function () use ($data, $company) {
            $data['company_id'] = $company->id;
            $data['uuid'] = (string) Str::uuid();
            if (! isset($data['medical_record_number'])) {
                $last = Patient::withTrashed()->where('company_id', $company->id)->max('id') ?? 0;
                $data['medical_record_number'] = 'MRN-'.str_pad((string) ($last + 1), 6, '0', STR_PAD_LEFT);
            }

            return Patient::query()->create($data);
        });
    }
}
