# Clinical API — Phase 2-D

## Overview

Phase 2-D migrates the Clinical Core (Patients, Doctors, Appointments) from Next.js/Prisma/SQLite to Laravel/MariaDB.

## Architecture

```
Frontend (Next.js :3000) → BFF Proxy (/api/*) → Laravel API (:8000/api/v1/*) → MariaDB
```

- **Frontend** UI stays unchanged — same components, same hooks
- **BFF Layer** Next.js API routes proxy requests to Laravel, handling Sanctum session forwarding
- **Laravel** owns all business logic, validation, authorization, and persistence
- **Sanctum SPA** cookie-based authentication with CSRF protection

## Modules

### Patients

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/patients` | List (paginated) |
| POST | `/api/v1/patients` | Create |
| GET | `/api/v1/patients/{uuid}` | Show |
| PUT | `/api/v1/patients/{uuid}` | Update |
| DELETE | `/api/v1/patients/{uuid}` | Soft delete |

### Doctors

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/doctors` | List (paginated, with branches) |
| POST | `/api/v1/doctors` | Create |
| GET | `/api/v1/doctors/{uuid}` | Show |
| PUT | `/api/v1/doctors/{uuid}` | Update |
| DELETE | `/api/v1/doctors/{uuid}` | Soft delete |

### Appointments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/appointments` | List (paginated) |
| POST | `/api/v1/appointments` | Create (with conflict detection) |
| GET | `/api/v1/appointments/{uuid}` | Show |
| PUT | `/api/v1/appointments/{uuid}` | Update |
| PUT | `/api/v1/appointments/{uuid}/cancel` | Cancel |
| PUT | `/api/v1/appointments/{uuid}/check-in` | Check in |
| PUT | `/api/v1/appointments/{uuid}/complete` | Complete |

## Layered Structure

```
app/
  Actions/          Business logic (CreatePatientAction, etc.)
    Patient/
    Doctor/
    Appointment/
  Enums/            Backed enums (PatientStatus, AppointmentStatus, etc.)
  Exceptions/
    Clinical/       AppointmentConflictException, InvalidAppointmentTransitionException
  Http/
    Controllers/    Api/V1/PatientController, DoctorController, AppointmentController
    Requests/       Store/Update form requests with validation
    Resources/      JSON Resource transformers
    Responses/      ApiResponse envelope (success/error)
  Models/           Patient, Doctor, Appointment (Eloquent)
  Policies/         PatientPolicy, DoctorPolicy, AppointmentPolicy
  Services/
    Clinical/       AppointmentConflictService
```

## Enums

- `PatientStatus`: active, inactive, critical, deceased
- `DoctorStatus`: available, busy, off-duty, on-leave
- `AppointmentStatus`: scheduled, checked-in, waiting, in-progress, completed, cancelled, no-show
- `AppointmentType`: consultation, follow-up, emergency, telemedicine, lab, imaging
- `Gender`: male, female
- `BloodType`: a_positive, a_negative, b_positive, b_negative, o_positive, o_negative, ab_positive, ab_negative
- `MaritalStatus`: single, married, divorced, widowed

## Permissions

| Permission | Module | Description |
|------------|--------|-------------|
| patients.view | patients | View list and details of patients |
| patients.create | patients | Register new patients |
| patients.update | patients | Edit patient information |
| patients.delete | patients | Delete patient records |
| doctors.view | doctors | View list and details of doctors |
| doctors.create | doctors | Add new doctors |
| doctors.update | doctors | Edit doctor information |
| doctors.delete | doctors | Remove doctor records |
| appointments.view | appointments | View appointments and schedules |
| appointments.create | appointments | Create new appointments |
| appointments.update | appointments | Reschedule or modify appointments |
| appointments.delete | appointments | Delete appointments |
| appointments.cancel | appointments | Cancel appointments |
| appointments.check_in | appointments | Check in patients for appointments |
| appointments.complete | appointments | Mark appointments as completed |

## Conflict Detection

The `AppointmentConflictService` prevents double-booking:
- Same doctor cannot have overlapping time slots
- Same patient cannot have overlapping time slots
- Cancelled/completed/no-show appointments are excluded from conflict detection
- Used by `CreateAppointmentAction` and `UpdateAppointmentAction`

## Tenant Isolation

All clinical entities are scoped to `company_id`. The `TenantContext` middleware ensures:
- Users only see data from their active company
- Cross-tenant access is rejected with `TENANT_ACCESS_DENIED`
- Branch access is validated where applicable

## Tests

Backend PHPUnit tests:
- `tests/Feature/PatientControllerTest.php` — 16 tests
- `tests/Feature/DoctorControllerTest.php` — 11 tests
- `tests/Feature/AppointmentControllerTest.php` — 15 tests
- `tests/Unit/AppointmentConflictServiceTest.php` — 9 tests

## Response Envelope

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "timestamp": "2026-07-30T12:00:00Z",
    "requestId": "uuid"
  }
}
```

Error responses use the same envelope with `success: false` and `error.code`, `error.message`, `error.details`.
