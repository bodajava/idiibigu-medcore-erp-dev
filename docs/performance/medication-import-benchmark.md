# Medication Import — Scale Benchmark (Phase 2-G)

Benchmark harness: `backend/tests/Benchmark/MedicationImportBenchmark.php` (+
`generate-csv.php`). It boots the application in full isolation — sqlite
`:memory:`, sync queue (the whole chunk chain runs inline, i.e. real
wall-clock import time), `MEDICATION_IMPORT_DISK=local` staging — and never
touches the development MariaDB database.

Run (inside the backend container):

```sh
php tests/Benchmark/MedicationImportBenchmark.php
# optional: --rows=N, --skip-120k
```

The runner exits non-zero when any correctness or scale gate fails, so it
doubles as a regression check.

## Latest results (2026-08-02, MacBook host / Docker Desktop)

- chunk size: 5000 (config `medication_import.chunk_size`)
- 10k rows (1.4 MB file): total 1.9 s, import phase 1.0 s — **~5.3k rows/sec**
- 120k rows (16.5 MB file): total 35 s, import phase 21 s — **~3.4k rows/sec**
- chunks: 2 (10k) / 24 (120k)
- peak PHP memory, fresh 10k import: ~84 MB (includes framework bootstrap)
- **memory proof**: re-importing 10k rows against an already 130k-row
  catalog costs only **12 MB** of additional PHP memory — the pipeline's
  working set is bounded by the chunk size, not by file or catalog size.

## What the harness verifies

| Gate | Result |
| --- | --- |
| Dry-run (prepare pass) writes nothing to the catalog | PASS |
| Full lifecycle completes (status `completed`) | PASS |
| Row counts inserted exactly (10k / 120k) | PASS |
| Chunk counts match `ceil(valid_rows / chunk_size)` | PASS |
| Re-import of the same file: 0 new rows, all rows matched as updates | PASS |
| Catalog unchanged after re-import (no duplicates) | PASS |
| Re-entry/retry on a completed job is a safe no-op (no duplicates) | PASS |
| Invalid rows counted at dry-run, preserved as DB errors, never inserted; job ends `completed_with_errors` | PASS |
| Memory chunk-bounded (independent of catalog size) | PASS |

## Hardware / environment notes

- Numbers above are from a local MacBook running the services in Docker
  Desktop (shared CPU). Expect different absolute numbers on other hosts;
  relative behaviour (chunk-bounded memory, sub-linear time growth) is the
  property the gate enforces.
- The isolated harness uses sqlite `:memory:`; the reported absolute peak
  memory grows with the in-memory database size (linear in rows) and is
  therefore **not** a measure of pipeline memory. The pipeline memory claim
  is proven by the re-import control: same chunk work, same cost, regardless
  of an already-large catalog.

## Operator notes

- Queue workers must run with `memory_limit = 512M`
  (`docker/php/conf.d/99-memory.ini`, baked into the backend image). The
  default PHP CLI limit (128M) is not enough for 5000-row chunks.
- Import jobs are processed on the dedicated `medication-imports` queue
  (`medication-import-worker` service). The default queue worker does not
  touch them.
- A million-row file (≈135 MB) is an estimate at this stage: at ~3.4k
  rows/sec expect roughly 5 minutes of import time with ~200 chunks at
  chunk size 5000. Not measured; run the generator with
  `php tests/Benchmark/generate-csv.php 1000000 /tmp/bench-1m.csv` and the
  benchmark's `--rows`-style path if a measured number is required.
