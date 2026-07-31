<?php

declare(strict_types=1);

namespace App\Enums;

enum InsuranceClaimStatus: string
{
    case Draft = 'draft';
    case Submitted = 'submitted';
    case Approved = 'approved';
    case PartiallyApproved = 'partially_approved';
    case Rejected = 'rejected';
    case Paid = 'paid';
}
