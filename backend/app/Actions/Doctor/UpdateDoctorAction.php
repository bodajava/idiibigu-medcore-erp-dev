<?php

declare(strict_types=1);

namespace App\Actions\Doctor;

use App\Exceptions\Tenant\TenantAccessDeniedException;
use App\Models\Doctor;
use App\Models\User;

class UpdateDoctorAction
{
    public function execute(Doctor $doctor, array $data, User $user): Doctor
    {
        if ($doctor->company_id !== $user->companies()->first()?->id) {
            throw new TenantAccessDeniedException;
        }
        $doctor->update($data);

        return $doctor->fresh();
    }
}
