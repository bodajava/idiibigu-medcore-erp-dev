<?php

declare(strict_types=1);

namespace App\Actions\Appointment;

use App\Enums\AppointmentStatus;
use App\Exceptions\Clinical\InvalidAppointmentTransitionException;
use App\Exceptions\Tenant\TenantAccessDeniedException;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CancelAppointmentAction
{
    public function execute(Appointment $appointment, string $reason, User $user): Appointment
    {
        if ($appointment->company_id !== $user->companies()->first()?->id) {
            throw new TenantAccessDeniedException;
        }

        return DB::transaction(function () use ($appointment, $reason) {
            if ($appointment->status === AppointmentStatus::Cancelled) {
                return $appointment;
            }
            if (in_array($appointment->status, [AppointmentStatus::Completed, AppointmentStatus::NoShow])) {
                throw new InvalidAppointmentTransitionException('Cannot cancel a completed or no-show appointment.');
            }
            $appointment->update([
                'status' => AppointmentStatus::Cancelled,
                'cancellation_reason' => $reason,
                'cancelled_at' => now(),
            ]);

            return $appointment->fresh();
        });
    }
}
