# Architecture Overview

## System Topology

```
Browser
  ↓
Nginx Same-Origin Gateway (:8080)
  ├── /api/v1/* → Laravel 12 / PHP 8.4 FPM
  ├── /ws/*     → Laravel Reverb
  ├── /api/*    → Next.js Legacy APIs
  └── /*         → Next.js Frontend
```

## Backend Services

### Laravel 12 (PHP 8.4)
- REST API with Service Layer pattern
- Stateful Sanctum Auth & Multi-tenant RBAC engine

### MariaDB
- Primary database
- Named volume: `mariadb_data`

### Redis
- Cache and Queue
- Named volume: `redis_data`

### MinIO
- S3-compatible storage
- Bucket: `medcore`
- Named volume: `minio_data`

### Laravel Reverb
- WebSocket server
- Port: 8080 (internal)

### Mailpit
- SMTP and email preview

### Queue Worker
- Processes Redis queue jobs
- Two workers: `queue-worker` consumes the `default` queue; the dedicated
  `medication-import-worker` consumes only `medication-imports` (import jobs
  never share a worker with general jobs).

### Scheduler
- Runs scheduled tasks via `php artisan schedule:work`

## Frontend

### Next.js (Node 22)
- Port 3000 (internal)
- Accessed primarily through Nginx gateway

## Network

- Single Docker network: `medcore_network`
- Internal DNS resolution by service name

## Ports

| Service | External | Internal |
|---------|----------|----------|
| Nginx | 8080 | 80 |
| Frontend | 3000 | 3000 |
| MinIO API | 9000 | 9000 |
| MinIO Console | 9001 | 9001 |
| Mailpit SMTP | 1025 | 1025 |
| Mailpit UI | 8025 | 8025 |

## Volumes

- `mariadb_data` - MariaDB data
- `redis_data` - Redis persistence
- `minio_data` - MinIO storage
- `frontend_node_modules` - Frontend dependencies

## Authentication & Authorization

### Authentication (Laravel Sanctum SPA)
- Stateful, cookie-based authentication
- Redis session storage
- CSRF protection via Sanctum
- Rate limited login (5 attempts/IP/minute)

### Authorization (Native RBAC)
- Tenant-scoped roles (per company)
- System-defined permission catalog
- Permission middleware: `permission:<code>`
- Gates/Policies for resource-level authorization
- `AssignRoleAction` and `SyncRolePermissionsAction` for role management

### Multi-Tenancy
- Session-backed active company/branch context
- Membership-verified context switching
- No global scopes (explicit query scoping)
- Cross-tenant isolation enforced at application layer
- EMR domain (encounters, allergies, chronic conditions): every query filtered
  by the tenant-context `company_id`; cross-tenant lookups 404, action-level
  ownership re-checks raise 403/422. Amendment chains reuse the encounter
  number with a `version` column (`unique(company_id, encounter_number,
  version)`). Clinical events (`emr.*`) are recorded in `audit_logs` with
  metadata limited to non-clinical identifiers — SOAP narrative is never
  logged (see `docs/security/clinical-data-logging.md`).

## Testing Isolation

- Tests run exclusively against in-memory SQLite
  (`APP_ENV=testing`, `DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`).
- A fail-fast guard (`Tests\Support\TestIsolationGuard`) aborts the suite in
  `TestCase::createApplication()` before `RefreshDatabase` can act if the
  resolved configuration is not the isolated context. Cached application
  configuration (`bootstrap/cache/config.php`) is deleted at test startup so it
  cannot redirect the suite to the development MariaDB.
- `composer test` uses `tests/run-isolated-tests.php`, which spawns PHPUnit in
  a dedicated child process with the isolation environment. **Never run
  `php artisan test` directly against a container with cached configuration** —
  `RefreshDatabase` is destructive to whichever database Laravel actually
  resolved. See `docs/testing.md`.

## Session Configuration

| Setting | Value |
|---------|-------|
| Driver | Redis |
| Cookie name | medcore_session |
| HttpOnly | true |
| SameSite | lax |
