import type { QueryClient } from '@tanstack/react-query'

export const patientKeys = {
  all: ['patients'] as const,
  detail: (uuid: string) => [...patientKeys.all, uuid] as const,
}
export const doctorKeys = {
  all: ['doctors'] as const,
  detail: (uuid: string) => [...doctorKeys.all, uuid] as const,
}
export const appointmentKeys = {
  all: ['appointments'] as const,
  detail: (uuid: string) => [...appointmentKeys.all, uuid] as const,
}
export const billingKeys = {
  invoices: ['billing', 'invoices'] as const,
}
export const laboratoryKeys = {
  labOrders: ['laboratory', 'lab-orders'] as const,
  labTests: ['laboratory', 'lab-tests'] as const,
}
export const pharmacyKeys = {
  prescriptions: ['pharmacy', 'prescriptions'] as const,
  medications: ['pharmacy', 'medications'] as const,
}

export function invalidateQuery(qc: QueryClient, queryKey: readonly unknown[]): void {
  void qc.invalidateQueries({ queryKey })
}

export function invalidateFinancialClinical(qc: QueryClient): void {
  invalidateQuery(qc, billingKeys.invoices)
  invalidateQuery(qc, laboratoryKeys.labOrders)
  invalidateQuery(qc, pharmacyKeys.prescriptions)
  invalidateQuery(qc, laboratoryKeys.labTests)
}

export function invalidateClinical(qc: QueryClient): void {
  invalidateQuery(qc, appointmentKeys.all)
  invalidateQuery(qc, patientKeys.all)
  invalidateQuery(qc, doctorKeys.all)
}
