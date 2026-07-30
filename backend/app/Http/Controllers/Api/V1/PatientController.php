<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Actions\Patient\CreatePatientAction;
use App\Actions\Patient\UpdatePatientAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Patient\StorePatientRequest;
use App\Http\Requests\Patient\UpdatePatientRequest;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Responses\ApiResponse;
use App\Models\Patient;
use App\Policies\PatientPolicy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PatientController extends Controller
{
    public function __construct(
        private readonly CreatePatientAction $createPatient,
        private readonly UpdatePatientAction $updatePatient,
        private readonly PatientPolicy $policy,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Patient::class);

        $perPage = (int) $request->input('per_page', 15);
        $patients = Patient::query()
            ->where('company_id', $request->user()->companies()->first()?->id)
            ->orderBy('created_at', 'desc')
            ->paginate(min($perPage, 100));

        return ApiResponse::success(
            PatientResource::collection($patients),
            ['pagination' => [
                'total' => $patients->total(),
                'per_page' => $patients->perPage(),
                'current_page' => $patients->currentPage(),
                'last_page' => $patients->lastPage(),
            ]],
            Response::HTTP_OK,
        );
    }

    public function show(Request $request, string $uuid): JsonResponse
    {
        $patient = Patient::query()->where('uuid', $uuid)->firstOrFail();

        $this->authorize('view', $patient);

        return ApiResponse::success(
            new PatientResource($patient),
            null,
            Response::HTTP_OK,
        );
    }

    public function store(StorePatientRequest $request): JsonResponse
    {
        $this->authorize('create', Patient::class);

        $patient = $this->createPatient->execute(
            $request->validated(),
            $request->user(),
        );

        return ApiResponse::success(
            new PatientResource($patient),
            null,
            Response::HTTP_CREATED,
        );
    }

    public function update(UpdatePatientRequest $request, string $uuid): JsonResponse
    {
        $patient = Patient::query()->where('uuid', $uuid)->firstOrFail();

        $this->authorize('update', $patient);

        $patient = $this->updatePatient->execute(
            $patient,
            $request->validated(),
            $request->user(),
        );

        return ApiResponse::success(
            new PatientResource($patient),
            null,
            Response::HTTP_OK,
        );
    }

    public function destroy(Request $request, string $uuid): JsonResponse
    {
        $patient = Patient::query()->where('uuid', $uuid)->firstOrFail();

        $this->authorize('delete', $patient);

        $patient->delete();

        return ApiResponse::success(null, null, Response::HTTP_NO_CONTENT);
    }
}
