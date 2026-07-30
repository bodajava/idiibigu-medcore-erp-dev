<?php

declare(strict_types=1);

namespace App\Http\Requests\Appointment;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_uuid' => ['sometimes', 'required', 'uuid', 'exists:patients,uuid'],
            'doctor_uuid' => ['sometimes', 'required', 'uuid', 'exists:doctors,uuid'],
            'branch_uuid' => ['sometimes', 'required', 'uuid', 'exists:branches,uuid'],
            'appointment_date' => ['sometimes', 'required', 'date'],
            'start_at' => ['sometimes', 'required', 'date_format:H:i'],
            'end_at' => ['sometimes', 'required', 'date_format:H:i', 'after:start_at'],
            'type' => ['nullable', 'string', 'in:consultation,follow-up,emergency,telemedicine,lab,imaging'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
