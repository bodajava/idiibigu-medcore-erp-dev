<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Branch;
use App\Models\Company;
use App\Models\Doctor;
use App\Models\Patient;
use App\Services\Tenant\TenantContext;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ImportLegacyClinicalData extends Command
{
    protected $signature = 'medcore:import-legacy-clinical
        {--execute : Actually perform the import (dry-run by default)}
        {--path= : Path to the legacy SQLite database file}
        {--company-uuid= : Target company UUID to import into}';

    protected $description = 'Import legacy Prisma/SQLite clinical data into the current tenant';

    private const EXPECTED_CHECKSUM = '3e535d70f809974d9cd8e58b53310e9220d2179b121b4480e6b48f386dad1655';

    public function handle(TenantContext $tenantContext): int
    {
        $path = $this->option('path') ?? base_path('../frontend/db/custom.db');
        $dryRun = ! $this->option('execute');
        $companyUuid = $this->option('company-uuid');

        if (! file_exists($path)) {
            $this->error("Legacy database not found at: {$path}");

            return self::FAILURE;
        }

        $actualChecksum = hash_file('sha256', $path);
        if ($actualChecksum !== self::EXPECTED_CHECKSUM) {
            $this->error('Legacy database checksum mismatch. Expected: ' . self::EXPECTED_CHECKSUM);
            $this->error('Actual: ' . $actualChecksum);
            $this->warn('Database may have been modified. Aborting for safety.');

            return self::FAILURE;
        }

        if ($companyUuid === null) {
            $companyUuid = $tenantContext->getCompanyUuid();
            if ($companyUuid === null) {
                $this->error('No tenant context. Use --company-uuid or set tenant context first.');

                return self::FAILURE;
            }
        }

        $company = Company::query()->where('uuid', $companyUuid)->first();
        if ($company === null) {
            $this->error("Company not found for UUID: {$companyUuid}");

            return self::FAILURE;
        }

        $this->info("Target company: {$company->name} ({$company->uuid})");
        if ($dryRun) {
            $this->warn('DRY-RUN MODE: No data will be written. Use --execute to import.');
        }

        try {
            $pdo = new \PDO("sqlite:{$path}");
            $pdo->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);

            $stats = [
                'patients' => $this->importTable($pdo, $company, 'Patient', $dryRun),
                'doctors' => $this->importTable($pdo, $company, 'Doctor', $dryRun),
            ];

            $this->newLine();
            $this->info('Import summary:');
            foreach ($stats as $table => $count) {
                $this->line("  {$table}: {$count}");
            }

            if ($dryRun) {
                $this->newLine();
                $this->warn('Dry-run complete. Run with --execute to perform the import.');
            }

            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error("Import failed: {$e->getMessage()}");

            return self::FAILURE;
        }
    }

    private function importTable(\PDO $pdo, Company $company, string $table, bool $dryRun): int
    {
        $count = 0;
        $legacyRows = $pdo->query("SELECT * FROM \"{$table}\"")->fetchAll(\PDO::FETCH_ASSOC);

        if (empty($legacyRows)) {
            $this->line("  No legacy {$table} records found.");

            return 0;
        }

        $this->newLine();
        $this->line("Found " . count($legacyRows) . " legacy {$table} records.");

        foreach ($legacyRows as $row) {
            $result = match ($table) {
                'Patient' => $this->importPatient($row, $company, $dryRun),
                'Doctor' => $this->importDoctor($row, $company, $dryRun),
                default => throw new \RuntimeException("Unknown table: {$table}"),
            };

            if ($result) {
                $count++;
            }
        }

        return $count;
    }

    private function importPatient(array $row, Company $company, bool $dryRun): bool
    {
        $uuid = $row['id'];
        if (Patient::query()->where('uuid', $uuid)->exists()) {
            $this->line("    SKIP: Patient {$uuid} already exists.");

            return false;
        }

        if ($dryRun) {
            $this->line("    WOULD IMPORT: Patient {$row['name']} ({$uuid})");

            return true;
        }

        DB::transaction(function () use ($row, $company, $uuid) {
            Patient::query()->create([
                'uuid' => $uuid,
                'company_id' => $company->id,
                'name' => $row['name'],
                'name_ar' => $row['nameAr'] ?? null,
                'email' => $row['email'] ?? null,
                'phone' => $row['phone'],
                'gender' => strtolower($row['gender'] ?? 'male'),
                'date_of_birth' => $row['dob'] ?? null,
                'blood_type' => isset($row['bloodType']) ? strtolower($row['bloodType']) : null,
                'status' => $row['status'] ?? 'active',
                'address' => $row['address'] ?? null,
                'emergency_contact' => $row['emergencyContact'] ?? null,
                'notes' => $row['notes'] ?? null,
                'created_at' => $row['createdAt'],
                'updated_at' => $row['updatedAt'],
            ]);
        });

        $this->line("    IMPORTED: Patient {$row['name']} ({$uuid})");

        return true;
    }

    private function importDoctor(array $row, Company $company, bool $dryRun): bool
    {
        $uuid = $row['id'];
        if (Doctor::query()->where('uuid', $uuid)->exists()) {
            $this->line("    SKIP: Doctor {$uuid} already exists.");

            return false;
        }

        if ($dryRun) {
            $this->line("    WOULD IMPORT: Doctor {$row['name']} ({$uuid})");

            return true;
        }

        DB::transaction(function () use ($row, $company, $uuid) {
            Doctor::query()->create([
                'uuid' => $uuid,
                'company_id' => $company->id,
                'name' => $row['name'],
                'name_ar' => $row['nameAr'] ?? null,
                'email' => $row['email'] ?? null,
                'phone' => $row['phone'],
                'specialty' => $row['specialty'],
                'license_number' => $row['licenseNo'] ?? null,
                'education' => $row['education'] ?? null,
                'status' => $row['status'] ?? 'available',
                'created_at' => $row['createdAt'],
                'updated_at' => $row['updatedAt'],
            ]);
        });

        $this->line("    IMPORTED: Doctor {$row['name']} ({$uuid})");

        return true;
    }
}
