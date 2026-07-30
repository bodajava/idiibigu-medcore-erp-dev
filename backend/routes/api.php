<?php

declare(strict_types=1);

use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\HealthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

Route::name('api.v1.')->prefix('v1')->group(function () {
    // Health
    Route::get('/health', HealthController::class)->name('health');
    Route::get('/health/dependencies', [HealthController::class, 'dependencies'])->name('health.dependencies');
    Route::post('/health/validate', function (Request $request) {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return response()->json(['success' => true, 'message' => 'Validation passed']);
    })->name('health.validate');

    // Auth
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('/login', [AuthController::class, 'login'])->name('login');
        Route::middleware('auth:sanctum')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
            Route::get('/me', [AuthController::class, 'me'])->name('me');
            Route::put('/context', [AuthController::class, 'context'])->name('context');
            Route::get('/permissions', [AuthController::class, 'permissions'])->name('permissions');
        });
    });
});
