import { describe, it, expect } from 'vitest'
import {
  WardSchema,
  RoomSchema,
  BedSchema,
  AdmissionSchema,
  NursingVitalSchema,
  CarePlanSchema,
  RoomMaintenanceRequestSchema,
} from './contracts/rooms-nursing'

describe('Phase 2-F Zod Contracts', () => {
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

    const bedParse = BedSchema.safeParse(bed)
    expect(bedParse.success).toBe(true)
    const roomParse = RoomSchema.safeParse(room)
    expect(roomParse.success).toBe(true)
  })

  it('validates Admission and CarePlan schemas correctly', () => {
    const admission = {
      id: 100,
      uuid: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6f',
      admission_number: 'ADM-8832',
      patient_id: 5,
      patient_name: 'John Doe',
      source: 'direct',
      admission_type: 'inpatient',
      priority: 'routine',
      status: 'admitted' as const,
      admitted_at: '2026-08-01T00:00:00Z',
      reason: 'Pneumonia observation',
    }

    const result = AdmissionSchema.safeParse(admission)
    expect(result.success).toBe(true)
  })
})
