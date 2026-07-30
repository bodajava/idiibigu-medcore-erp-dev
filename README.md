# MedCore - Enterprise Medical ERP / HIS / EMR

## Architecture

- **Frontend**: Next.js / React / TypeScript
- **Backend**: Laravel 12 / PHP 8.4
- **Database**: MariaDB
- **Cache / Queue**: Redis
- **Session**: Redis
- **Storage**: MinIO (S3-compatible)
- **WebSockets**: Laravel Reverb
- **Mail**: Mailpit (dev)
- **Gateway**: Nginx (same-origin)
- **Authentication**: Laravel Sanctum (SPA / stateful)

## Quick Start

```bash
cp .env.example .env
docker compose build
docker compose up -d
```

## Ports

| Service | Port |
|---------|------|
| Nginx (main entry) | 8080 |
| Frontend (direct) | 3000 |
| MinIO API | 9000 |
| MinIO Console | 9001 |
| Mailpit UI | 8025 |
| Mailpit SMTP | 1025 |

## API Endpoints

### Health
- `GET /api/v1/health` - Basic health check
- `GET /api/v1/health/dependencies` - Dependency status

### Authentication
- `GET /sanctum/csrf-cookie` - Get CSRF token (204)
- `POST /api/v1/auth/login` - Login (rate limited: 5/min)
- `POST /api/v1/auth/logout` - Logout (requires auth)
- `GET /api/v1/auth/me` - Current user profile (requires auth)
- `PUT /api/v1/auth/context` - Switch active company/branch (requires auth + tenant context)
- `GET /api/v1/auth/permissions` - Effective permissions (requires auth + tenant context)

## Authentication

- **Mechanism**: Laravel Sanctum SPA (stateful, cookie-based)
- **Session Storage**: Redis (HTTP-only, secure cookies)
- **CSRF**: Sanctum's built-in CSRF protection
- **Password Hashing**: Bcrypt (cost 12)
- **No JWT / Bearer tokens for SPA**

## RBAC

- Native Laravel implementation (no external package)
- Tenant-scoped roles (per company)
- System-defined permission catalog
- Permission checking via middleware: `permission:<code>`

## Documentation

See [docs/architecture.md](docs/architecture.md) for detailed architecture.
See [docs/local-development.md](docs/local-development.md) for development setup.
See [docs/migration-plan-laravel.md](docs/migration-plan-laravel.md) for migration strategy.
See [docs/database/identity-tenancy-schema.md](docs/database/identity-tenancy-schema.md) for schema.
See [docs/security/authentication.md](docs/security/authentication.md) for auth details.
See [docs/security/tenant-isolation.md](docs/security/tenant-isolation.md) for tenant isolation.
