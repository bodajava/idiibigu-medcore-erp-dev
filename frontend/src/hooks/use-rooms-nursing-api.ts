import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { LaravelEnvelopeSchema, ApiContractError } from '@/lib/contracts/shared'
import {
  WardSchema,
  RoomSchema,
  BedSchema,
  AdmissionSchema,
  BedAssignmentSchema,
  NursingVitalSchema,
  NursingNoteSchema,
  CarePlanSchema,
  RoomMaintenanceRequestSchema,
} from '@/lib/contracts/rooms-nursing'
import { extractApiError } from '@/lib/api-error'
import { toast } from 'sonner'
import { z } from 'zod'

export function useWards(params?: { status?: string }) {
  return useQuery({
    queryKey: ['wards', params],
    queryFn: async () => {
      const sp = new URLSearchParams()
      if (params?.status) sp.set('status', params.status)
      const res = await fetch(`/api/wards?${sp.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch wards')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(WardSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid wards response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useRooms(params?: { ward_id?: number; status?: string; room_type?: string }) {
  return useQuery({
    queryKey: ['rooms', params],
    queryFn: async () => {
      const sp = new URLSearchParams()
      if (params?.ward_id) sp.set('ward_id', String(params.ward_id))
      if (params?.status) sp.set('status', params.status)
      if (params?.room_type) sp.set('room_type', params.room_type)
      const res = await fetch(`/api/rooms?${sp.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch rooms')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(RoomSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid rooms response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useBeds(params?: { room_id?: number; status?: string }) {
  return useQuery({
    queryKey: ['beds', params],
    queryFn: async () => {
      const sp = new URLSearchParams()
      if (params?.room_id) sp.set('room_id', String(params.room_id))
      if (params?.status) sp.set('status', params.status)
      const res = await fetch(`/api/beds?${sp.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch beds')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(BedSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid beds response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useAdmissions(params?: { status?: string; patient_id?: number }) {
  return useQuery({
    queryKey: ['admissions', params],
    queryFn: async () => {
      const sp = new URLSearchParams()
      if (params?.status) sp.set('status', params.status)
      if (params?.patient_id) sp.set('patient_id', String(params.patient_id))
      const res = await fetch(`/api/admissions?${sp.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch admissions')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(AdmissionSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid admissions response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useAdmitPatient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      patient_id: number
      attending_doctor_id?: number | null
      bed_id?: number | null
      source?: string
      admission_type?: string
      priority?: string
      reason: string
      diagnosis?: string | null
      notes?: string | null
    }) => {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(AdmissionSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid admit response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissions'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['beds'] })
    },
  })
}

export function useAssignBed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ admissionUuid, bedId, reason }: { admissionUuid: string; bedId: number; reason?: string }) => {
      const res = await fetch(`/api/admissions/${admissionUuid}/assign-bed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bed_id: bedId, reason }),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(BedAssignmentSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid assign-bed response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissions'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['beds'] })
    },
  })
}

export function useTransferPatient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ admissionUuid, bedId, reason }: { admissionUuid: string; bedId: number; reason?: string }) => {
      const res = await fetch(`/api/admissions/${admissionUuid}/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bed_id: bedId, reason }),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(BedAssignmentSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid transfer response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissions'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['beds'] })
    },
  })
}

export function useDischargePatient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ admissionUuid, notes }: { admissionUuid: string; notes?: string }) => {
      const res = await fetch(`/api/admissions/${admissionUuid}/discharge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(AdmissionSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid discharge response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissions'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['beds'] })
    },
  })
}

export function useVitals(admissionUuid?: string) {
  return useQuery({
    queryKey: ['vitals', admissionUuid],
    enabled: !!admissionUuid,
    queryFn: async () => {
      const res = await fetch(`/api/admissions/${admissionUuid}/vitals`)
      if (!res.ok) throw new Error('Failed to fetch vitals')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(NursingVitalSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid vitals response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useRecordVitals() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ admissionUuid, vitals }: { admissionUuid: string; vitals: { temperature?: number; pulse?: number; respiratory_rate?: number; systolic_bp?: number; diastolic_bp?: number; oxygen_saturation?: number; blood_glucose?: number; pain_score?: number; notes?: string } }) => {
      const res = await fetch(`/api/admissions/${admissionUuid}/vitals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vitals),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(NursingVitalSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid vitals record response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['vitals', variables.admissionUuid] })
      queryClient.invalidateQueries({ queryKey: ['admissions'] })
    },
  })
}

export function useNursingNotes(admissionUuid?: string) {
  return useQuery({
    queryKey: ['nursing-notes', admissionUuid],
    enabled: !!admissionUuid,
    queryFn: async () => {
      const res = await fetch(`/api/admissions/${admissionUuid}/nursing-notes`)
      if (!res.ok) throw new Error('Failed to fetch nursing notes')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(NursingNoteSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid notes response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useCreateNursingNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ admissionUuid, note_type, content }: { admissionUuid: string; note_type: string; content: string }) => {
      const res = await fetch(`/api/admissions/${admissionUuid}/nursing-notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note_type, content }),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(NursingNoteSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid nursing note response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['nursing-notes', variables.admissionUuid] })
    },
  })
}

export function useCarePlans(admissionUuid?: string) {
  return useQuery({
    queryKey: ['care-plans', admissionUuid],
    enabled: !!admissionUuid,
    queryFn: async () => {
      const res = await fetch(`/api/admissions/${admissionUuid}/care-plans`)
      if (!res.ok) throw new Error('Failed to fetch care plans')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(CarePlanSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid care plans response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useCreateCarePlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ admissionUuid, title, diagnosis_or_problem, goal, interventions }: { admissionUuid: string; title: string; diagnosis_or_problem: string; goal: string; interventions: string }) => {
      const res = await fetch(`/api/admissions/${admissionUuid}/care-plans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, diagnosis_or_problem, goal, interventions }),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(CarePlanSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid care plan creation response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['care-plans', variables.admissionUuid] })
    },
  })
}

export function useCompleteCarePlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ carePlanUuid }: { carePlanUuid: string }) => {
      const res = await fetch(`/api/care-plans/${carePlanUuid}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(CarePlanSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid care plan completion response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['care-plans'] })
    },
  })
}

export function useMaintenanceRequests(params?: { status?: string }) {
  return useQuery({
    queryKey: ['maintenance-requests', params],
    queryFn: async () => {
      const sp = new URLSearchParams()
      if (params?.status) sp.set('status', params.status)
      const res = await fetch(`/api/maintenance-requests?${sp.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch maintenance requests')
      const json = await res.json()
      const envelope = LaravelEnvelopeSchema(z.array(RoomMaintenanceRequestSchema))
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid maintenance requests response', parsed.error.issues)
      }
      return parsed.data.data
    },
  })
}

export function useCreateMaintenanceRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { room_id?: number | null; bed_id?: number | null; description: string; priority?: string }) => {
      const res = await fetch('/api/maintenance-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(RoomMaintenanceRequestSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid maintenance request creation response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['beds'] })
    },
  })
}

export function useStartMaintenance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ uuid }: { uuid: string }) => {
      const res = await fetch(`/api/maintenance-requests/${uuid}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(RoomMaintenanceRequestSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid maintenance start response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['beds'] })
    },
  })
}

export function useCompleteMaintenance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ uuid, completion_notes }: { uuid: string; completion_notes?: string }) => {
      const res = await fetch(`/api/maintenance-requests/${uuid}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completion_notes }),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = extractApiError(json) || "An error occurred"
        toast.error(errMsg)
        throw new Error(errMsg)
      }
      const envelope = LaravelEnvelopeSchema(RoomMaintenanceRequestSchema)
      const parsed = envelope.safeParse(json)
      if (!parsed.success) {
        throw new ApiContractError('Invalid maintenance complete response', parsed.error.issues)
      }
      return parsed.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['beds'] })
    },
  })
}
