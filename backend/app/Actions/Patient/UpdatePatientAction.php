<?php

declare(strict_types=1);

namespace App\Actions\Patient;

use App\Exceptions\Tenant\TenantAccessDeniedException;
use App\Models\Patient;
use App\Models\User;

class UpdatePatientAction
{
    public function execute(Patient $patient, array $data, User $user): Patient
    {
        if ($patient->company_id !== $user->companies()->first()?->id) {
            throw new TenantAccessDeniedException;
        }
        $patient->update($data);

        return $patient->fresh();
    }
}
