<?php

declare(strict_types=1);

namespace App\Http\Requests\Insurance;

use Illuminate\Foundation\Http\FormRequest;

class StoreInsurancePlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'insurance_payer_id' => ['required', 'integer'],
            'code' => ['required', 'string', 'max:50'],
            'name' => ['required', 'string', 'max:150'],
            'plan_type' => ['required', 'in:hmo,ppo,epo,pos,government,corporate'],
            'coverage_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'deductible_amount' => ['required', 'numeric', 'min:0'],
            'copay_amount' => ['required', 'numeric', 'min:0'],
            'annual_limit' => ['nullable', 'numeric', 'min:0'],
            'requires_pre_authorization' => ['sometimes', 'boolean'],
            'effective_from' => ['required', 'date'],
            'effective_to' => ['nullable', 'date', 'after_or_equal:effective_from'],
            'status' => ['required', 'in:active,inactive,expired'],
        ];
    }
}
