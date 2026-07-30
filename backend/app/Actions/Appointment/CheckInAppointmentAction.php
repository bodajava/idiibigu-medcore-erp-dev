<?php

declare(strict_types=1);

namespace App\Actions\Appointment;

use App\Enums\AppointmentStatus;
use App\Exceptions\Clinical\InvalidAppointmentTransitionException;
use App\Exceptions\Tenant\TenantAccessDeniedException;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CheckInAppointmentAction
{
    public function execute(Appointment $appointment, User $user): Appointment
    {
        if ($appointment->company_id !== $user->companies()->first()?->id) {
            throw new TenantAccessDeniedException;
        }

        return DB::transaction(function () use ($appointment) {
            if (! in_array($appointment->status, [AppointmentStatus::Scheduled, AppointmentStatus::Waiting])) {
                throw new InvalidAppointmentTransitionException('Cannot check in an appointment that is not scheduled or waiting.');
            }
            $appointment->update([
                'status' => AppointmentStatus::CheckedIn,
                'checked_in_at' => now(),
            ]);

            return $appointment->fresh();
        });
    }
}
