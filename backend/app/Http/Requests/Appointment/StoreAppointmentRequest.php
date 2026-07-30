<?php

declare(strict_types=1);

namespace App\Http\Requests\Appointment;

use Illuminate\Foundation\Http\FormRequest;

class StoreAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_uuid' => ['required', 'uuid', 'exists:patients,uuid'],
            'doctor_uuid' => ['required', 'uuid', 'exists:doctors,uuid'],
            'branch_uuid' => ['required', 'uuid', 'exists:branches,uuid'],
            'appointment_date' => ['required', 'date'],
            'start_at' => ['required', 'date_format:H:i'],
            'end_at' => ['required', 'date_format:H:i', 'after:start_at'],
            'type' => ['nullable', 'string', 'in:consultation,follow-up,emergency,telemedicine,lab,imaging'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
