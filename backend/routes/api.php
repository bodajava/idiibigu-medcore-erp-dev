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

    // Clinical - Patients, Doctors, Appointments
    Route::middleware(['auth:sanctum', 'tenant.context'])->group(function () {
        Route::prefix('patients')->name('patients.')->group(function () {
            Route::get('/', [PatientController::class, 'index'])->name('index')
                ->middleware('permission:patients.view');
            Route::post('/', [PatientController::class, 'store'])->name('store')
                ->middleware('permission:patients.create');
            Route::get('{uuid}', [PatientController::class, 'show'])->name('show')
                ->whereUuid('uuid')
                ->middleware('permission:patients.view');
            Route::put('{uuid}', [PatientController::class, 'update'])->name('update')
                ->whereUuid('uuid')
                ->middleware('permission:patients.update');
            Route::delete('{uuid}', [PatientController::class, 'destroy'])->name('destroy')
                ->whereUuid('uuid')
                ->middleware('permission:patients.delete');
        });

        // Clinical - Doctors
        Route::prefix('doctors')->name('doctors.')->group(function () {
            Route::get('/', [DoctorController::class, 'index'])->name('index')
                ->middleware('permission:doctors.view');
            Route::post('/', [DoctorController::class, 'store'])->name('store')
                ->middleware('permission:doctors.create');
            Route::get('{uuid}', [DoctorController::class, 'show'])->name('show')
                ->whereUuid('uuid')
                ->middleware('permission:doctors.view');
            Route::put('{uuid}', [DoctorController::class, 'update'])->name('update')
                ->whereUuid('uuid')
                ->middleware('permission:doctors.update');
            Route::delete('{uuid}', [DoctorController::class, 'destroy'])->name('destroy')
                ->whereUuid('uuid')
                ->middleware('permission:doctors.delete');
        });

        // Clinical - Appointments
        Route::prefix('appointments')->name('appointments.')->group(function () {
            Route::get('/', [AppointmentController::class, 'index'])->name('index')
                ->middleware('permission:appointments.view');
            Route::post('/', [AppointmentController::class, 'store'])->name('store')
                ->middleware('permission:appointments.create');
            Route::get('{uuid}', [AppointmentController::class, 'show'])->name('show')
                ->whereUuid('uuid')
                ->middleware('permission:appointments.view');
            Route::put('{uuid}', [AppointmentController::class, 'update'])->name('update')
                ->whereUuid('uuid')
                ->middleware('permission:appointments.update');
            Route::put('{uuid}/cancel', [AppointmentController::class, 'cancel'])->name('cancel')
                ->whereUuid('uuid')
                ->middleware('permission:appointments.cancel');
            Route::put('{uuid}/check-in', [AppointmentController::class, 'checkIn'])->name('check-in')
                ->whereUuid('uuid')
                ->middleware('permission:appointments.check_in');
            Route::put('{uuid}/complete', [AppointmentController::class, 'complete'])->name('complete')
                ->whereUuid('uuid')
                ->middleware('permission:appointments.complete');
        });
    });
});
