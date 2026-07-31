<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\InsuranceClaimStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class InsuranceClaim extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'uuid', 'company_id', 'branch_id', 'patient_id', 'invoice_id',
        'claim_number', 'provider', 'policy_number', 'status',
        'submitted_amount', 'approved_amount', 'rejected_amount',
        'submitted_at', 'processed_at', 'rejection_reason',
    ];

    protected function casts(): array
    {
        return [
            'uuid' => 'string',
            'status' => InsuranceClaimStatus::class,
            'submitted_amount' => 'decimal:2',
            'approved_amount' => 'decimal:2',
            'rejected_amount' => 'decimal:2',
            'submitted_at' => 'datetime',
            'processed_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (InsuranceClaim $claim) {
            if ($claim->uuid === null) {
                $claim->uuid = (string) Str::uuid();
            }
        });
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
