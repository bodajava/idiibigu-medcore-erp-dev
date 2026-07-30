<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Responses\ApiResponse;
use App\Services\Health\HealthService;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    public function __invoke(HealthService $service): JsonResponse
    {
        return ApiResponse::success($service->basic());
    }

    public function dependencies(HealthService $service): JsonResponse
    {
        $deps = $service->dependencies();
        $allUp = collect($deps)->every(fn (string $s): bool => $s === 'up');

        if (! $allUp) {
            return ApiResponse::error(
                'SERVICE_DOWN',
                'One or more dependencies are unavailable',
                503,
                ['dependencies' => $deps]
            );
        }

        return ApiResponse::success(['dependencies' => $deps]);
    }
}
