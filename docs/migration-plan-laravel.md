# Laravel Migration Plan

## Current State

- Frontend: Next.js with Prisma/SQLite
- Backend: Laravel 12 skeleton (PHP 8.4)
- Database: SQLite (frontend) → MariaDB (target)

## Cutover Strategy

### Phase 1: Foundation ✅
- Docker infrastructure
- PHP 8.4 runtime
- MariaDB/Redis/MinIO setup
- Health APIs

### Phase 2: Data Layer
- Create Laravel migrations for core tables
- Implement service/repository pattern
- Set up Prisma → Laravel data bridge

### Phase 3: API Migration
- Move end-user APIs from Next.js to Laravel
- Keep /api/* legacy routes during transition
- Migrate one module at a time

### Phase 4: Legacy Removal
- Remove SQLite dependency
- Remove Next.js API routes
- Finalize cutover

## Routing

```
Development:
  /api/v1/* → Laravel (new APIs)
  /api/*    → Next.js (legacy) until migrated

Production:
  /api/*    → Laravel only
```

## No Production Mock Fallback

Do not mock production services in development. All services run via Docker.
