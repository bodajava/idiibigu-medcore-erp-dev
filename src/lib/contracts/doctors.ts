import { z } from 'zod'

export const doctorStatusSchema = z.enum(['available', 'busy', 'off-duty', 'on-leave'])
export type DoctorStatus = z.infer<typeof doctorStatusSchema>

export const doctorScheduleEntrySchema = z.object({
  day: z.string(),
  start: z.string(),
  end: z.string(),
})
export type DoctorScheduleEntry = z.infer<typeof doctorScheduleEntrySchema>

// Raw Schema matching Prisma Doctor model and mockDoctors fallback
export const rawDoctorReadSchema = z.object({
  id: z.string(),
  name: z.string(),
  nameAr: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  phone: z.string(),
  specialty: z.string(),
  department: z.string(),
  licenseNo: z.string().nullable().optional(),
  education: z.string().nullable().optional(),
  fee: z.number().optional(),
  status: doctorStatusSchema.optional(),
  rating: z.number().optional(),
  experience: z.number().optional(),
  avatar: z.string().nullable().optional(),
  patientsToday: z.number().optional(),
  totalPatients: z.number().nullable().optional(),
  schedule: z.union([z.string(), z.array(doctorScheduleEntrySchema)]).nullable().optional(),
})

export type RawDoctorReadDto = z.infer<typeof rawDoctorReadSchema>

export const rawDoctorsListResponseSchema = z.array(rawDoctorReadSchema)

// Normalized UI DTO for application consumption
export interface DoctorReadDto {
  id: string
  name: string
  nameAr?: string
  email: string
  phone: string
  specialty: string
  department: string
  licenseNo?: string
  education?: string
  fee: number
  status: DoctorStatus
  rating: number
  experience: number
  avatar?: string
  patientsToday: number
  totalPatients?: number
  schedule: DoctorScheduleEntry[]
}

/**
 * Explicit Mapper function converting Raw API DTO to Normalized UI DTO.
 * Adheres strictly to exactOptionalPropertyTypes by conditionally assigning optional properties.
 */
export function mapRawDoctorToDto(raw: RawDoctorReadDto): DoctorReadDto {
  let parsedSchedule: DoctorScheduleEntry[] = []
  if (Array.isArray(raw.schedule)) {
    const valid = z.array(doctorScheduleEntrySchema).safeParse(raw.schedule)
    if (valid.success) {
      parsedSchedule = valid.data
    }
  } else if (typeof raw.schedule === 'string' && raw.schedule.trim().length > 0) {
    try {
      const json = JSON.parse(raw.schedule)
      const valid = z.array(doctorScheduleEntrySchema).safeParse(json)
      if (valid.success) {
        parsedSchedule = valid.data
      }
    } catch {
      parsedSchedule = []
    }
  }

  const dto: DoctorReadDto = {
    id: raw.id,
    name: raw.name,
    email: raw.email ?? '',
    phone: raw.phone,
    specialty: raw.specialty,
    department: raw.department,
    fee: raw.fee ?? 0,
    status: raw.status ?? 'available',
    rating: raw.rating ?? 0,
    experience: raw.experience ?? 0,
    patientsToday: raw.patientsToday ?? 0,
    schedule: parsedSchedule,
  }

  if (raw.nameAr !== null && raw.nameAr !== undefined) {
    dto.nameAr = raw.nameAr
  }
  if (raw.licenseNo !== null && raw.licenseNo !== undefined) {
    dto.licenseNo = raw.licenseNo
  }
  if (raw.education !== null && raw.education !== undefined) {
    dto.education = raw.education
  }
  if (raw.avatar !== null && raw.avatar !== undefined) {
    dto.avatar = raw.avatar
  }
  if (raw.totalPatients !== null && raw.totalPatients !== undefined) {
    dto.totalPatients = raw.totalPatients
  }

  return dto
}
