<?php

declare(strict_types=1);

namespace App\Actions\Appointment;

use App\Enums\AppointmentStatus;
use App\Exceptions\Clinical\InvalidAppointmentTransitionException;
use App\Exceptions\Tenant\TenantAccessDeniedException;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CompleteAppointmentAction
{
    public function execute(Appointment $appointment, User $user): Appointment
    {
        if ($appointment->company_id !== $user->companies()->first()?->id) {
            throw new TenantAccessDeniedException;
        }

        return DB::transaction(function () use ($appointment) {
            if ($appointment->status === AppointmentStatus::Completed) {
                return $appointment;
            }
            if (in_array($appointment->status, [AppointmentStatus::Cancelled, AppointmentStatus::NoShow])) {
                throw new InvalidAppointmentTransitionException('Cannot complete a cancelled or no-show appointment.');
            }
            $appointment->update([
                'status' => AppointmentStatus::Completed,
                'completed_at' => now(),
            ]);

            return $appointment->fresh();
        });
    }
}
