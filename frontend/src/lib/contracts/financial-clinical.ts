import { z } from 'zod'
import { LaravelEnvelopeSchema } from './shared'

// --- Billing Schemas ---
export const invoiceItemSchema = z.object({
  id: z.number(),
  item_type: z.string(),
  description: z.string(),
  quantity: z.union([z.number(), z.string()]),
  unit_price: z.union([z.number(), z.string()]),
  subtotal: z.union([z.number(), z.string()]),
  discount_amount: z.union([z.number(), z.string()]),
  tax_amount: z.union([z.number(), z.string()]),
  total_amount: z.union([z.number(), z.string()]),
})

export const paymentSchema = z.object({
  uuid: z.string(),
  payment_number: z.string(),
  payment_method: z.string(),
  amount: z.union([z.number(), z.string()]),
  status: z.string(),
  paid_at: z.string().nullable().optional(),
})

export const invoiceSchema = z.object({
  uuid: z.string(),
  invoice_number: z.string(),
  patient: z.object({
    uuid: z.string(),
    name: z.string(),
  }).nullable().optional(),
  status: z.string(),
  currency: z.string(),
  subtotal: z.union([z.number(), z.string()]),
  discount_amount: z.union([z.number(), z.string()]),
  tax_amount: z.union([z.number(), z.string()]),
  total_amount: z.union([z.number(), z.string()]),
  paid_amount: z.union([z.number(), z.string()]),
  balance_amount: z.union([z.number(), z.string()]),
  items: z.array(invoiceItemSchema).optional(),
  payments: z.array(paymentSchema).optional(),
  created_at: z.string().nullable().optional(),
})

export const insuranceClaimSchema = z.object({
  uuid: z.string(),
  claim_number: z.string(),
  invoice_uuid: z.string().nullable().optional(),
  provider_name: z.string(),
  policy_number: z.string(),
  claim_amount: z.union([z.number(), z.string()]),
  approved_amount: z.union([z.number(), z.string()]).nullable().optional(),
  status: z.string(),
  submitted_at: z.string().nullable().optional(),
})

export const invoicesListResponseSchema = LaravelEnvelopeSchema(z.array(invoiceSchema))
export const invoiceSingleResponseSchema = LaravelEnvelopeSchema(invoiceSchema)
export const insuranceClaimsListResponseSchema = LaravelEnvelopeSchema(z.array(insuranceClaimSchema))

// --- Accounting Schemas ---
export const accountSchema = z.object({
  uuid: z.string(),
  code: z.string(),
  name: z.string(),
  type: z.string(),
  balance: z.union([z.number(), z.string()]),
  is_active: z.boolean(),
})

export const journalLineSchema = z.object({
  id: z.number(),
  account_code: z.string().optional(),
  account_name: z.string().optional(),
  debit: z.union([z.number(), z.string()]),
  credit: z.union([z.number(), z.string()]),
  description: z.string().nullable().optional(),
})

export const journalEntrySchema = z.object({
  uuid: z.string(),
  entry_number: z.string(),
  date: z.string(),
  description: z.string().nullable().optional(),
  status: z.string(),
  lines: z.array(journalLineSchema).optional(),
})

export const accountingPeriodSchema = z.object({
  uuid: z.string(),
  name: z.string(),
  start_date: z.string(),
  end_date: z.string(),
  status: z.string(),
})

export const accountsListResponseSchema = LaravelEnvelopeSchema(z.array(accountSchema))
export const journalEntriesListResponseSchema = LaravelEnvelopeSchema(z.array(journalEntrySchema))
export const accountingPeriodsListResponseSchema = LaravelEnvelopeSchema(z.array(accountingPeriodSchema))

// --- Laboratory Schemas ---
export const labTestSchema = z.object({
  uuid: z.string(),
  code: z.string(),
  name: z.string(),
  category: z.string(),
  price: z.union([z.number(), z.string()]),
  specimen_type: z.string().nullable().optional(),
  is_active: z.boolean(),
})

export const labResultSchema = z.object({
  id: z.number(),
  parameter: z.string(),
  value: z.string(),
  unit: z.string().nullable().optional(),
  reference_range: z.string().nullable().optional(),
  flag: z.string().nullable().optional(),
  is_amended: z.boolean().optional(),
  verified_at: z.string().nullable().optional(),
})

export const labOrderItemSchema = z.object({
  id: z.number(),
  lab_test: labTestSchema.nullable().optional(),
  status: z.string(),
  results: z.array(labResultSchema).optional(),
})

export const labOrderSchema = z.object({
  uuid: z.string(),
  order_number: z.string(),
  patient: z.object({
    uuid: z.string(),
    name: z.string(),
  }).nullable().optional(),
  priority: z.string(),
  status: z.string(),
  ordered_at: z.string(),
  items: z.array(labOrderItemSchema).optional(),
})

export const labTestCatalogSchema = labTestSchema

// --- Pharmacy Schemas ---
export const medicationSchema = z.object({
  uuid: z.string(),
  code: z.string().optional(),
  sku: z.string().optional(),
  trade_name: z.string().optional(),
  generic_name: z.string(),
  brand_name: z.string().nullable().optional(),
  dosage_form: z.string(),
  strength: z.string(),
  unit: z.string().optional(),
  controlled_substance: z.boolean().optional(),
  status: z.string().optional(),
})

export const medicationBatchSchema = z.object({
  uuid: z.string().optional(),
  id: z.number().optional(),
  batch_number: z.string(),
  quantity_available: z.union([z.number(), z.string()]),
  expiry_date: z.string(),
})

export const prescriptionItemSchema = z.object({
  id: z.number(),
  medication: medicationSchema.nullable().optional(),
  dosage: z.string().nullable().optional(),
  frequency: z.string().nullable().optional(),
  duration: z.string().nullable().optional(),
  quantity: z.number(),
})

export const prescriptionSchema = z.object({
  uuid: z.string(),
  prescription_number: z.string(),
  patient: z.object({
    uuid: z.string(),
    name: z.string(),
  }).nullable().optional(),
  doctor: z.object({
    uuid: z.string(),
    name: z.string(),
  }).nullable().optional(),
  status: z.string(),
  prescribed_at: z.string(),
  notes: z.string().nullable().optional(),
  items: z.array(prescriptionItemSchema).optional(),
})

export const dispensingSchema = z.object({
  uuid: z.string(),
  dispensing_number: z.string(),
  status: z.string(),
  dispensed_at: z.string(),
})

export const medicationsListResponseSchema = LaravelEnvelopeSchema(z.array(medicationSchema))
export const prescriptionsListResponseSchema = LaravelEnvelopeSchema(z.array(prescriptionSchema))
export const prescriptionSingleResponseSchema = LaravelEnvelopeSchema(prescriptionSchema)

// Infer Types from Zod Contracts
export type Invoice = z.infer<typeof invoiceSchema>
export type Account = z.infer<typeof accountSchema>
export type JournalEntry = z.infer<typeof journalEntrySchema>
export type LabOrder = z.infer<typeof labOrderSchema>
export type Medication = z.infer<typeof medicationSchema>
export type Prescription = z.infer<typeof prescriptionSchema>
