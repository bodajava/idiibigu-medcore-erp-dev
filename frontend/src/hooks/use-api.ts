import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { rawDoctorsListResponseSchema, mapRawDoctorToDto, type DoctorReadDto } from '@/lib/contracts/doctors'
import { rawPatientsListResponseSchema, mapRawPatientToDto, type PatientReadDto } from '@/lib/contracts/patients'
import { rawAppointmentsListResponseSchema, mapRawAppointmentToDto, type AppointmentReadDto } from '@/lib/contracts/appointments'

// Patients
export function usePatients() {
  return useQuery<PatientReadDto[]>({
    queryKey: ['patients'],
    queryFn: async () => {
      const res = await fetch('/api/patients')
      if (!res.ok) throw new Error('Failed to fetch patients')
      const json = await res.json()
      // Handle both Laravel wrapped {success, data} and direct array responses
      const data = json.data ?? json
      const parsed = rawPatientsListResponseSchema.safeParse({ data })
      if (!parsed.success) {
        throw new Error('Invalid patients API response contract')
      }
      return parsed.data.data.map(mapRawPatientToDto)
    },
    staleTime: 30 * 1000,
  })
}

export function useCreatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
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

// Appointments
export function useAppointments() {
  return useQuery<AppointmentReadDto[]>({
    queryKey: ['appointments'],
    queryFn: async () => {
      const res = await fetch('/api/appointments')
      if (!res.ok) throw new Error('Failed to fetch appointments')
      const json = await res.json()
      const data = json.data ?? json
      const parsed = rawAppointmentsListResponseSchema.safeParse({ data })
      if (!parsed.success) {
        throw new Error('Invalid appointments API response contract')
      }
      return parsed.data.data.map(mapRawAppointmentToDto)
    },
    staleTime: 30 * 1000,
  })
}

export function useCreateAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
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

// Doctors
export function useDoctors() {
  return useQuery<DoctorReadDto[]>({
    queryKey: ['doctors'],
    queryFn: async () => {
      const res = await fetch('/api/doctors')
      if (!res.ok) throw new Error('Failed to fetch doctors')
      const json = await res.json()
      const data = json.data ?? json
      const parsed = rawDoctorsListResponseSchema.safeParse({ data })
      if (!parsed.success) {
        throw new Error('Invalid doctors API response contract')
      }
      return parsed.data.data.map(mapRawDoctorToDto)
    },
    staleTime: 30 * 1000,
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
