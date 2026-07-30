import { z } from 'zod'

export const patientGenderSchema = z.enum(['male', 'female'])
export type PatientGender = z.infer<typeof patientGenderSchema>

export const patientStatusSchema = z.enum(['active', 'inactive', 'critical'])
export type PatientStatus = z.infer<typeof patientStatusSchema>

export const rawPatientReadSchema = z.object({
  id: z.string(),
  name: z.string(),
  nameAr: z.string().nullable().optional(),
  nationalId: z.string().nullable().optional(),
  phone: z.string(),
  email: z.string().nullable().optional(),
  gender: patientGenderSchema.optional(),
  dob: z.string().nullable().optional(),
  bloodType: z.string().nullable().optional(),
  insurance: z.string().nullable().optional(),
  insuranceProvider: z.string().nullable().optional(),
  status: patientStatusSchema.optional(),
  lastVisit: z.string().optional(),
  nextAppointment: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
  allergies: z.union([z.string(), z.array(z.string())]).nullable().optional(),
  chronicDiseases: z.union([z.string(), z.array(z.string())]).nullable().optional(),
  emergencyContact: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  balance: z.number().optional(),
})

export type RawPatientReadDto = z.infer<typeof rawPatientReadSchema>

export const rawPatientsListResponseSchema = z.array(rawPatientReadSchema)

export interface PatientReadDto {
  id: string
  name: string
  nameAr?: string
  nationalId: string
  phone: string
  email: string
  gender: PatientGender
  dob: string
  bloodType: string
  insurance: string
  status: PatientStatus
  lastVisit: string
  nextAppointment: string | null
  avatar?: string
  allergies: string[]
  chronicDiseases: string[]
  emergencyContact: string
  address: string
  balance: number
}

type RawStringArrayValue = string | string[] | null | undefined

function parseStringArray(input: RawStringArrayValue): string[] {
  if (Array.isArray(input)) {
    const valid = z.array(z.string()).safeParse(input)
    if (valid.success) return valid.data
  } else if (typeof input === 'string' && input.trim().length > 0) {
    try {
      const json = JSON.parse(input)
      const valid = z.array(z.string()).safeParse(json)
      if (valid.success) return valid.data
    } catch {
      return []
    }
  }
  return []
}

/**
 * Explicit Mapper function converting Raw API Patient DTO to Normalized UI DTO.
 * Adheres strictly to exactOptionalPropertyTypes by conditionally assigning optional properties.
 * Documented API gap: If lastVisit is not provided by DB/API, an empty string is set for UI stability.
 */
export function mapRawPatientToDto(raw: RawPatientReadDto): PatientReadDto {
  const dto: PatientReadDto = {
    id: raw.id,
    name: raw.name,
    nationalId: raw.nationalId ?? '',
    phone: raw.phone,
    email: raw.email ?? '',
    gender: raw.gender ?? 'male',
    dob: raw.dob ?? '',
    bloodType: raw.bloodType ?? '',
    insurance: raw.insurance ?? raw.insuranceProvider ?? '',
    status: raw.status ?? 'active',
    lastVisit: raw.lastVisit ?? '',
    nextAppointment: raw.nextAppointment ?? null,
    allergies: parseStringArray(raw.allergies),
    chronicDiseases: parseStringArray(raw.chronicDiseases),
    emergencyContact: raw.emergencyContact ?? '',
    address: raw.address ?? '',
    balance: raw.balance ?? 0,
  }

  if (raw.nameAr !== null && raw.nameAr !== undefined) {
    dto.nameAr = raw.nameAr
  }
  if (raw.avatar !== null && raw.avatar !== undefined) {
    dto.avatar = raw.avatar
  }

  return dto
}
