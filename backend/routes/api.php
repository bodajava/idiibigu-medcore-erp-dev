<?php

declare(strict_types=1);

use App\Http\Controllers\Api\V1\AppointmentController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\DoctorController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\PatientController;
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

    // Clinical - Patients
    Route::middleware('auth:sanctum')->group(function () {
        Route::prefix('patients')->name('patients.')->group(function () {
            Route::get('/', [PatientController::class, 'index'])->name('index');
            Route::post('/', [PatientController::class, 'store'])->name('store');
            Route::get('{uuid}', [PatientController::class, 'show'])->name('show')
                ->whereUuid('uuid');
            Route::put('{uuid}', [PatientController::class, 'update'])->name('update')
                ->whereUuid('uuid');
            Route::delete('{uuid}', [PatientController::class, 'destroy'])->name('destroy')
                ->whereUuid('uuid');
        });

        // Clinical - Doctors
        Route::prefix('doctors')->name('doctors.')->group(function () {
            Route::get('/', [DoctorController::class, 'index'])->name('index');
            Route::post('/', [DoctorController::class, 'store'])->name('store');
            Route::get('{uuid}', [DoctorController::class, 'show'])->name('show')
                ->whereUuid('uuid');
            Route::put('{uuid}', [DoctorController::class, 'update'])->name('update')
                ->whereUuid('uuid');
            Route::delete('{uuid}', [DoctorController::class, 'destroy'])->name('destroy')
                ->whereUuid('uuid');
        });

        // Clinical - Appointments
        Route::prefix('appointments')->name('appointments.')->group(function () {
            Route::get('/', [AppointmentController::class, 'index'])->name('index');
            Route::post('/', [AppointmentController::class, 'store'])->name('store');
            Route::get('{uuid}', [AppointmentController::class, 'show'])->name('show')
                ->whereUuid('uuid');
            Route::put('{uuid}', [AppointmentController::class, 'update'])->name('update')
                ->whereUuid('uuid');
            Route::put('{uuid}/cancel', [AppointmentController::class, 'cancel'])->name('cancel')
                ->whereUuid('uuid');
            Route::put('{uuid}/check-in', [AppointmentController::class, 'checkIn'])->name('check-in')
                ->whereUuid('uuid');
            Route::put('{uuid}/complete', [AppointmentController::class, 'complete'])->name('complete')
                ->whereUuid('uuid');
        });
    });
});
