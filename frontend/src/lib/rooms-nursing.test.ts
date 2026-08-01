import { describe, it, expect } from 'vitest'
import {
  WardSchema,
  RoomSchema,
  BedSchema,
  AdmissionSchema,
  NursingVitalSchema,
  CarePlanSchema,
  RoomMaintenanceRequestSchema,
  LaravelEnvelopeSchema,
} from './contracts/rooms-nursing'
import { extractApiError } from './api-error'

describe('Phase 2-F Zod Contracts & Payload Processing', () => {
  it('validates Ward schema correctly', () => {
    const data = {
      id: 1,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      code: 'WARD-A',
      name: 'General Ward',
      name_ar: 'العنبر العام',
      type: 'general',
      floor: 1,
      gender_restriction: 'none',
      capacity: 10,
      status: 'active',
      rooms_count: 5,
    }
    const result = WardSchema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('rejects invalid Ward schema missing code', () => {
    const data = {
      id: 1,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      name: 'General Ward',
      type: 'general',
    }
    const result = WardSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('validates Room and Bed schemas correctly', () => {
    const bed = {
      id: 10,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      code: 'B-101A',
      label: 'Bed 101-A',
      bed_type: 'standard',
      status: 'available' as const,
      room_id: 2,
      ward_id: 1,
    }

    const room = {
      id: 2,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6e',
      code: 'R-101',
      name: 'Room 101',
      room_type: 'ipd' as const,
      floor: 1,
      capacity: 2,
      status: 'available' as const,
      daily_rate: 500,
      ward_id: 1,
      beds: [bed],
    }

    expect(BedSchema.safeParse(bed).success).toBe(true)
    expect(RoomSchema.safeParse(room).success).toBe(true)
  })

  it('validates Vital, CarePlan, and Maintenance schemas', () => {
    const vital = {
      id: 1,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      admission_id: 10,
      patient_id: 100,
      recorded_by: 5,
      recorded_at: '2026-08-01T10:00:00Z',
      temperature: 37.2,
      pulse: 80,
    }

    const carePlan = {
      id: 2,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6e',
      admission_id: 10,
      patient_id: 100,
      title: 'Post-op care',
      diagnosis_or_problem: 'Appendectomy',
      goal: 'Recovery without infection',
      interventions: 'Antibiotics and pain management',
      status: 'active' as const,
      started_at: '2026-08-01T10:00:00Z',
    }

    const maint = {
      id: 3,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6f',
      description: 'Repair AC unit',
      priority: 'high' as const,
      status: 'requested' as const,
      requested_by: 12,
      requested_at: '2026-08-01T08:00:00Z',
    }

    expect(NursingVitalSchema.safeParse(vital).success).toBe(true)
    expect(CarePlanSchema.safeParse(carePlan).success).toBe(true)
    expect(RoomMaintenanceRequestSchema.safeParse(maint).success).toBe(true)
  })

  it('parses Laravel API envelope and extracts error messages properly', () => {
    const envelopeData = {
      success: true,
      data: [{ id: 1, name: 'Ward 1' }],
    }
    const parsedEnvelope = LaravelEnvelopeSchema.safeParse(envelopeData)
    expect(parsedEnvelope.success).toBe(true)

    const errorJson = {
      success: false,
      error: {
        code: 'BED_NOT_AVAILABLE',
        message: 'The requested bed is already occupied.',
      },
    }
    const extractedMsg = extractApiError(errorJson)
    expect(extractedMsg).toBe('The requested bed is already occupied.')
  })
})
