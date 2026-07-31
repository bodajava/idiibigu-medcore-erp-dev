# Pharmacy & FEFO Inventory Schema Documentation

## Schema
- **Medication**: Catalog of drugs, SKUs, forms, strengths, and controlled substance flags.
- **MedicationBatch**: Batches with `quantity_received`, `quantity_available`, and `expiry_date`.
- **Prescription & Items**: Patient prescriptions linked to active tenant context.
- **Dispensing & Items**: Dispense records fulfilling prescription lines.
- **StockMovement**: Immutable inventory audit log tracking receipts, dispenses, adjustments, and transfers.

## FEFO Allocation Rules
- Batches selected in ascending order of `expiry_date`.
- Expired batches (`expiry_date < TODAY`) strictly excluded.
- Row-locking (`FOR UPDATE`) used during dispensing to prevent negative stock and race conditions.
