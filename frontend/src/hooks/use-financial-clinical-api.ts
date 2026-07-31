import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { LaravelEnvelopeSchema, ApiContractError } from '@/lib/contracts/shared'
import {
  invoiceSchema,
  accountSchema,
  journalEntrySchema,
  accountingPeriodSchema,
  labOrderSchema,
  labTestCatalogSchema,
  medicationSchema,
  prescriptionSchema,
} from '@/lib/contracts/financial-clinical'
import { z } from 'zod'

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
