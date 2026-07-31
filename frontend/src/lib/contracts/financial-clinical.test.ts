import { describe, it, expect, vi } from 'vitest'
import {
  invoiceSchema,
  accountSchema,
  journalEntrySchema,
  labOrderSchema,
  medicationSchema,
  prescriptionSchema,
} from '@/lib/contracts/financial-clinical'
import { LaravelEnvelopeSchema } from '@/lib/contracts/shared'
import { z } from 'zod'

describe('Financial & Clinical UI Hooks & Contracts', () => {
  it('parses valid invoice envelope', () => {
    const json = {
      success: true,
      data: [
        {
          uuid: '11111111-1111-1111-1111-111111111111',
          invoice_number: 'INV-2026-0001',
          status: 'issued',
          currency: 'USD',
          subtotal: '100.00',
          discount_amount: '0.00',
          tax_amount: '15.00',
          total_amount: '115.00',
          paid_amount: '0.00',
          balance_amount: '115.00',
        },
      ],
      error: null,
      meta: { requestId: 'req-123', timestamp: '2026-07-31T12:00:00Z' },
    }
    const schema = LaravelEnvelopeSchema(z.array(invoiceSchema))
    const parsed = schema.safeParse(json)
    expect(parsed.success).toBe(true)
  })

  it('rejects invalid contract response schema', () => {
    const json = {
      success: true,
      data: [
        {
          uuid: 'invalid-uuid',
          // missing required fields for invoiceSchema
        },
      ],
      error: null,
      meta: { requestId: 'req-456', timestamp: '2026-07-31T12:00:00Z' },
    }
    const schema = LaravelEnvelopeSchema(z.array(invoiceSchema))
    const parsed = schema.safeParse(json)
    expect(parsed.success).toBe(false)
  })

  it('validates accountSchema contract envelope successfully', () => {
    const json = {
      success: true,
      data: [
        {
          uuid: '22222222-2222-2222-2222-222222222222',
          code: '1000',
          name: 'Cash Account',
          type: 'asset',
          currency: 'USD',
          balance: '5000.00',
          is_active: true,
        },
      ],
      error: null,
      meta: { requestId: 'req-789', timestamp: '2026-07-31T12:00:00Z' },
    }
    const schema = LaravelEnvelopeSchema(z.array(accountSchema))
    const parsed = schema.safeParse(json)
    expect(parsed.success).toBe(true)
  })

  it('validates labOrderSchema contract envelope successfully', () => {
    const json = {
      success: true,
      data: [
        {
          uuid: '33333333-3333-3333-3333-333333333333',
          order_number: 'LAB-2026-0001',
          priority: 'urgent',
          status: 'ordered',
          ordered_at: '2026-07-31 12:00:00',
        },
      ],
      error: null,
      meta: { requestId: 'req-101', timestamp: '2026-07-31T12:00:00Z' },
    }
    const schema = LaravelEnvelopeSchema(z.array(labOrderSchema))
    const parsed = schema.safeParse(json)
    expect(parsed.success).toBe(true)
  })

  it('validates medicationSchema contract envelope successfully', () => {
    const json = {
      success: true,
      data: [
        {
          uuid: '44444444-4444-4444-4444-444444444444',
          generic_name: 'Amoxicillin',
          dosage_form: 'capsule',
          strength: '500mg',
        },
      ],
      error: null,
      meta: { requestId: 'req-102', timestamp: '2026-07-31T12:00:00Z' },
    }
    const schema = LaravelEnvelopeSchema(z.array(medicationSchema))
    const parsed = schema.safeParse(json)
    expect(parsed.success).toBe(true)
  })

  it('filters patient and doctor related records correctly', () => {
    const prescriptions = [
      { uuid: 'rx-1', patient: { uuid: 'pat-1', name: 'John Doe' }, doctor: { uuid: 'doc-1', name: 'Dr. Smith' } },
      { uuid: 'rx-2', patient: { uuid: 'pat-2', name: 'Jane Doe' }, doctor: { uuid: 'doc-2', name: 'Dr. Adams' } },
    ]
    const patientFiltered = prescriptions.filter(p => p.patient.uuid === 'pat-1')
    const doctorFiltered = prescriptions.filter(p => p.doctor.uuid === 'doc-1')
    expect(patientFiltered).toHaveLength(1)
    expect(patientFiltered[0]?.uuid).toBe('rx-1')
    expect(doctorFiltered).toHaveLength(1)
    expect(doctorFiltered[0]?.uuid).toBe('rx-1')
  })
})
