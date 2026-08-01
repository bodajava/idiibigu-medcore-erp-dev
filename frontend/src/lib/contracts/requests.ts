import { z } from 'zod'

const uuidField = z.string().uuid()

export const createInvoiceItemSchema = z.object({
  description: z.string().min(1),
  item_type: z.string().optional(),
  quantity: z.number().int().positive(),
  unit_price: z.union([z.number(), z.string()]),
  discount_amount: z.number().optional(),
  tax_rate: z.number().optional(),
})

export const createInvoiceSchema = z.object({
  patient_uuid: uuidField,
  notes: z.string().optional(),
  items: z.array(createInvoiceItemSchema).min(1),
})
export type CreateInvoicePayload = z.infer<typeof createInvoiceSchema>

export const createLabOrderItemSchema = z.object({
  lab_test_uuid: uuidField,
})

export const createLabOrderSchema = z.object({
  patient_uuid: uuidField,
  doctor_uuid: uuidField.optional(),
  priority: z.string().optional(),
  clinical_notes: z.string().optional(),
  items: z.array(createLabOrderItemSchema).min(1),
})
export type CreateLabOrderPayload = z.infer<typeof createLabOrderSchema>

export const createPrescriptionItemSchema = z.object({
  medication_uuid: uuidField,
  dose: z.string().optional(),
  route: z.string().optional(),
  frequency: z.string().optional(),
  duration: z.string().optional(),
  quantity: z.number().int().positive(),
  instructions: z.string().optional(),
  substitution_allowed: z.boolean().optional(),
})

export const createPrescriptionSchema = z.object({
  patient_uuid: uuidField,
  doctor_uuid: uuidField.optional(),
  prescribed_at: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(createPrescriptionItemSchema).min(1),
})
export type CreatePrescriptionPayload = z.infer<typeof createPrescriptionSchema>

export const createAppointmentSchema = z.object({
  patient_uuid: uuidField,
  doctor_uuid: uuidField,
  branch_uuid: uuidField.optional(),
  appointment_date: z.string(),
  start_at: z.string(),
  end_at: z.string().optional(),
  type: z.string().optional(),
  reason: z.string().optional(),
  notes: z.string().optional(),
})
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>

export type ValidationResult<T> = { success: true; data: T } | { success: false; message: string }

export function summarizeIssues(issues: z.ZodIssue[]): string {
  const first = issues[0]
  if (first) {
    const field = first.path.length ? first.path.join('.') : 'form'
    return `${field}: ${first.message}`
  }
  return 'Invalid form data'
}
