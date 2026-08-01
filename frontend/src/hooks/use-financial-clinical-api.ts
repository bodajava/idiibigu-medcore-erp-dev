import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { LaravelEnvelopeSchema, ApiContractError } from '@/lib/contracts/shared'
import { z } from 'zod'
import {
  invoiceSchema,
  accountSchema,
  journalEntrySchema,
  accountingPeriodSchema,
  labOrderSchema,
  labTestCatalogSchema,
  medicationSchema,
  prescriptionSchema,
  type Invoice,
  type LabOrder,
  type Prescription,
} from '@/lib/contracts/financial-clinical'
import { billingKeys, laboratoryKeys, pharmacyKeys, invalidateQuery } from '@/lib/query-keys'
import { extractApiError } from '@/lib/api-error'
import type {
  CreateInvoicePayload,
  CreateLabOrderPayload,
  CreatePrescriptionPayload,
} from '@/lib/contracts/requests'

// ─── Billing Hooks ──────────────────────────────────────────────────────────

export function useInvoices() {
  return useQuery({
    queryKey: ['billing', 'invoices'],
    queryFn: async () => {
      const res = await fetch('/api/billing')
      if (!res.ok) throw new Error('Failed to fetch invoices')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(invoiceSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid invoices API response', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data
    },
    staleTime: 30 * 1000,
  })
}

// ─── Accounting Hooks ───────────────────────────────────────────────────────

export function useAccounts() {
  return useQuery({
    queryKey: ['accounting', 'accounts'],
    queryFn: async () => {
      const res = await fetch('/api/accounting/accounts')
      if (!res.ok) throw new Error('Failed to fetch accounts')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(accountSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid accounts API response', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data
    },
    staleTime: 30 * 1000,
  })
}

export function useJournalEntries() {
  return useQuery({
    queryKey: ['accounting', 'journal-entries'],
    queryFn: async () => {
      const res = await fetch('/api/accounting/journal-entries')
      if (!res.ok) throw new Error('Failed to fetch journal entries')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(journalEntrySchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid journal entries API response', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data
    },
    staleTime: 30 * 1000,
  })
}

// ─── Laboratory Hooks ───────────────────────────────────────────────────────

export function useLabOrders() {
  return useQuery({
    queryKey: ['laboratory', 'lab-orders'],
    queryFn: async () => {
      const res = await fetch('/api/laboratory')
      if (!res.ok) throw new Error('Failed to fetch lab orders')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(labOrderSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid lab orders API response', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data
    },
    staleTime: 30 * 1000,
  })
}

export function useLabTestCatalog() {
  return useQuery({
    queryKey: ['laboratory', 'lab-tests'],
    queryFn: async () => {
      const res = await fetch('/api/laboratory/lab-tests')
      if (!res.ok) throw new Error('Failed to fetch lab test catalog')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(labTestCatalogSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid lab test catalog response', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data
    },
    staleTime: 30 * 1000,
  })
}

// ─── Pharmacy Hooks ─────────────────────────────────────────────────────────

export function useMedications() {
  return useQuery({
    queryKey: ['pharmacy', 'medications'],
    queryFn: async () => {
      const res = await fetch('/api/pharmacy/medications')
      if (!res.ok) throw new Error('Failed to fetch medications')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(medicationSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid medications API response', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data
    },
    staleTime: 30 * 1000,
  })
}

export function usePrescriptions() {
  return useQuery({
    queryKey: ['pharmacy', 'prescriptions'],
    queryFn: async () => {
      const res = await fetch('/api/prescriptions')
      if (!res.ok) throw new Error('Failed to fetch prescriptions')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(prescriptionSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid prescriptions API response', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data
    },
    staleTime: 30 * 1000,
  })
}

// ─── Create request functions (testable, no React hooks) ─────────────────────

export async function createInvoiceRequest(data: CreateInvoicePayload): Promise<Invoice> {
  const res = await fetch('/api/billing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(extractApiError(json) ?? 'Failed to create invoice')
  }
  const parsed = LaravelEnvelopeSchema(invoiceSchema).safeParse(json)
  if (!parsed.success) {
    throw new ApiContractError('Invalid invoice creation response', parsed.error.issues, json?.meta?.requestId)
  }
  return parsed.data.data
}

export async function createLabOrderRequest(data: CreateLabOrderPayload): Promise<LabOrder> {
  const res = await fetch('/api/laboratory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(extractApiError(json) ?? 'Failed to create lab order')
  }
  const parsed = LaravelEnvelopeSchema(labOrderSchema).safeParse(json)
  if (!parsed.success) {
    throw new ApiContractError('Invalid lab order creation response', parsed.error.issues, json?.meta?.requestId)
  }
  return parsed.data.data
}

export async function createPrescriptionRequest(data: CreatePrescriptionPayload): Promise<Prescription> {
  const res = await fetch('/api/prescriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(extractApiError(json) ?? 'Failed to create prescription')
  }
  const parsed = LaravelEnvelopeSchema(prescriptionSchema).safeParse(json)
  if (!parsed.success) {
    throw new ApiContractError('Invalid prescription creation response', parsed.error.issues, json?.meta?.requestId)
  }
  return parsed.data.data
}

// ─── Create mutations ─────────────────────────────────────────────────────────

export function useCreateInvoice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createInvoiceRequest,
    onSuccess: () => {
      invalidateQuery(qc, billingKeys.invoices)
      toast.success('Invoice created successfully')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}

export function useCreateLabOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createLabOrderRequest,
    onSuccess: () => {
      invalidateQuery(qc, laboratoryKeys.labOrders)
      toast.success('Lab order created successfully')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}

export function useCreatePrescription() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createPrescriptionRequest,
    onSuccess: () => {
      invalidateQuery(qc, pharmacyKeys.prescriptions)
      toast.success('Prescription created successfully')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
