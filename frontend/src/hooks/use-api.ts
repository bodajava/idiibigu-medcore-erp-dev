import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { LaravelEnvelopeSchema, ApiContractError } from '@/lib/contracts/shared'
import {
  rawDoctorReadSchema,
  mapRawDoctorToDto, type DoctorReadDto,
} from '@/lib/contracts/doctors'
import {
  rawPatientReadSchema,
  mapRawPatientToDto,
  type PatientReadDto,
  type CreatePatientInput,
  type UpdatePatientInput,
} from '@/lib/contracts/patients'
import {
  rawAppointmentReadSchema,
  mapRawAppointmentToDto,
  type AppointmentReadDto,
  type CreateAppointmentInput,
  type UpdateAppointmentInput,
} from '@/lib/contracts/appointments'
import {
  type CreateDoctorInput,
  type UpdateDoctorInput,
} from '@/lib/contracts/doctors'

// ─── Single-item hooks ──────────────────────────────────────────────────────

export function usePatient(uuid: string | null) {
  return useQuery<PatientReadDto | null>({
    queryKey: ['patients', uuid],
    queryFn: async () => {
      if (!uuid) return null
      const res = await fetch(`/api/patients/${uuid}`)
      if (!res.ok) throw new Error('Failed to fetch patient')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(rawPatientReadSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid patient API response contract', parsed.error.issues, json?.meta?.requestId)
      }
      return mapRawPatientToDto(parsed.data.data)
    },
    staleTime: 30 * 1000,
    enabled: !!uuid,
  })
}

export function useDoctor(uuid: string | null) {
  return useQuery<DoctorReadDto | null>({
    queryKey: ['doctors', uuid],
    queryFn: async () => {
      if (!uuid) return null
      const res = await fetch(`/api/doctors/${uuid}`)
      if (!res.ok) throw new Error('Failed to fetch doctor')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(rawDoctorReadSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid doctor API response contract', parsed.error.issues, json?.meta?.requestId)
      }
      return mapRawDoctorToDto(parsed.data.data)
    },
    staleTime: 30 * 1000,
    enabled: !!uuid,
  })
}

export function useAppointment(uuid: string | null) {
  return useQuery<AppointmentReadDto | null>({
    queryKey: ['appointments', uuid],
    queryFn: async () => {
      if (!uuid) return null
      const res = await fetch(`/api/appointments/${uuid}`)
      if (!res.ok) throw new Error('Failed to fetch appointment')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(rawAppointmentReadSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid appointment API response contract', parsed.error.issues, json?.meta?.requestId)
      }
      return mapRawAppointmentToDto(parsed.data.data)
    },
    staleTime: 30 * 1000,
    enabled: !!uuid,
  })
}

// ─── List hooks ──────────────────────────────────────────────────────────────

// Patients
export function usePatients() {
  return useQuery<PatientReadDto[]>({
    queryKey: ['patients'],
    queryFn: async () => {
      const res = await fetch('/api/patients')
      if (!res.ok) throw new Error('Failed to fetch patients')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(rawPatientReadSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid patients API response contract', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data.map(mapRawPatientToDto)
    },
    staleTime: 30 * 1000,
  })
}

export function useCreatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreatePatientInput) => {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to create patient')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['patients'] })
      toast.success('Patient registered successfully')
    },
    onError: () => {
      toast.error('Failed to register patient')
    },
  })
}

export function useUpdatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: UpdatePatientInput) => {
      const res = await fetch(`/api/patients/${data.uuid}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to update patient')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['patients'] })
      toast.success('Patient updated successfully')
    },
    onError: () => {
      toast.error('Failed to update patient')
    },
  })
}

// Appointments
export function useAppointments() {
  return useQuery<AppointmentReadDto[]>({
    queryKey: ['appointments'],
    queryFn: async () => {
      const res = await fetch('/api/appointments')
      if (!res.ok) throw new Error('Failed to fetch appointments')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(rawAppointmentReadSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid appointments API response contract', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data.map(mapRawAppointmentToDto)
    },
    staleTime: 30 * 1000,
  })
}

export function useCreateAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateAppointmentInput) => {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to create appointment')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] })
      toast.success('Appointment scheduled successfully')
    },
    onError: () => {
      toast.error('Failed to schedule appointment')

    },
  })
}

export function useUpdateAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: UpdateAppointmentInput) => {
      const res = await fetch(`/api/appointments/${data.uuid}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to update appointment')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] })
      toast.success('Appointment updated successfully')
    },
    onError: () => {
      toast.error('Failed to update appointment')
    },
  })
}

// Doctors
export function useDoctors() {
  return useQuery<DoctorReadDto[]>({
    queryKey: ['doctors'],
    queryFn: async () => {
      const res = await fetch('/api/doctors')
      if (!res.ok) throw new Error('Failed to fetch doctors')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(rawDoctorReadSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid doctors API response contract', parsed.error.issues, json?.meta?.requestId)
      }
      return parsed.data.data.map(mapRawDoctorToDto)
    },
    staleTime: 30 * 1000,
  })
}

export function useCreateDoctor() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateDoctorInput) => {
      const res = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to create doctor')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['doctors'] })
      toast.success('Doctor registered successfully')
    },
    onError: () => {
      toast.error('Failed to register doctor')
    },
  })
}

export function useUpdateDoctor() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: UpdateDoctorInput) => {
      const res = await fetch(`/api/doctors/${data.uuid}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to update doctor')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['doctors'] })
      toast.success('Doctor updated successfully')
    },
    onError: () => {
      toast.error('Failed to update doctor')
    },
  })
}

// Prescriptions
export function usePrescriptions() {
  return useQuery({
    queryKey: ['prescriptions'],
    queryFn: async () => {
      const res = await fetch('/api/prescriptions')
      if (!res.ok) throw new Error('Failed to fetch prescriptions')
      return res.json()
    },
    staleTime: 30 * 1000,
  })
}

// Lab Tests
export function useLabTests() {
  return useQuery({
    queryKey: ['labTests'],
    queryFn: async () => {
      const res = await fetch('/api/laboratory')
      if (!res.ok) throw new Error('Failed to fetch lab tests')
      return res.json()
    },
    staleTime: 30 * 1000,
  })
}

// Invoices
export function useInvoices() {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const res = await fetch('/api/billing')
      if (!res.ok) throw new Error('Failed to fetch invoices')
      return res.json()
    },
    staleTime: 30 * 1000,
  })
}
