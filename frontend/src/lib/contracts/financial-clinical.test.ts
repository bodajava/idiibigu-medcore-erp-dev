import { describe, it, expect } from 'vitest'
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

describe('Financial & Clinical Zod Contracts', () => {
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

  it('rejects invalid invoice schema', () => {
    const json = {
      data: [
        {
          uuid: 'invalid-uuid',
          // missing invoice_number & amounts
        },
      ],
    }
    const schema = LaravelEnvelopeSchema(z.array(invoiceSchema))
    const parsed = schema.safeParse(json)
    expect(parsed.success).toBe(false)
  })
})
