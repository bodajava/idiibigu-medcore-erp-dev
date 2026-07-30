# MedCore - Enterprise Medical ERP / HIS / EMR

## Architecture

- **Frontend**: Next.js / React / TypeScript
- **Backend**: Laravel 12 / PHP 8.4
- **Database**: MariaDB
- **Cache / Queue**: Redis
- **Storage**: MinIO (S3-compatible)
- **WebSockets**: Laravel Reverb
- **Mail**: Mailpit (dev)
- **Gateway**: Nginx (same-origin)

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

## Health Endpoints

- `GET /api/v1/health` - Basic health check
- `GET /api/v1/health/dependencies` - Dependency status

## Docker Commands

```bash
docker compose build    # Build images
docker compose up -d    # Start services
docker compose ps       # List services
docker compose logs -f  # Follow logs
docker compose down     # Stop services
```

## Documentation

See [docs/architecture.md](docs/architecture.md) for detailed architecture.
See [docs/local-development.md](docs/local-development.md) for development setup.
See [docs/migration-plan-laravel.md](docs/migration-plan-laravel.md) for migration strategy.
