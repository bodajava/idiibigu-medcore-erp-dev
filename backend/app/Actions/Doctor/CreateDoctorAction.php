<?php

declare(strict_types=1);

namespace App\Actions\Doctor;

use App\Models\Doctor;
use App\Models\User;
use App\Services\Tenant\TenantContext;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreateDoctorAction
{
    public function __construct(private readonly TenantContext $tenantContext) {}

    public function execute(array $data, User $user): Doctor
    {
        $companyUuid = $this->tenantContext->getCompanyUuid();
        if ($companyUuid === null) {
            throw new \RuntimeException('No tenant context.');
        }
        $company = $user->companies()->where('uuid', $companyUuid)->firstOrFail();

        return DB::transaction(function () use ($data, $company) {
            $data['company_id'] = $company->id;
            $data['uuid'] = (string) Str::uuid();

            return Doctor::query()->create($data);
        });
    }
}
