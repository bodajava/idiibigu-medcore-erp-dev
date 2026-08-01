'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from '@/components/ui/dialog'
import {
  BedDouble, DoorOpen, Wrench, Sparkles, Building2, Plus, Search, LayoutGrid, List,
  ChevronRight, Activity, ThermometerSun, Users, Clock, CheckCircle2, AlertTriangle,
  CalendarDays, Stethoscope, ArrowRight, ArrowLeft, Filter, MapPin, BedSingle,
  Hammer, Droplets, Eye, ArrowRightLeft, LogOut
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo } from 'react'

import {
  useWards, useRooms, useBeds, useAdmissions, useMaintenanceRequests,
  useAdmitPatient, useAssignBed, useTransferPatient, useDischargePatient,
  useCreateMaintenanceRequest, useStartMaintenance, useCompleteMaintenance
} from '@/hooks/use-rooms-nursing-api'
import { usePatients } from '@/hooks/use-api'
import {
  buildAdmitPayload,
  buildAssignBedPayload,
  buildTransferPayload,
  buildDischargePayload,
  buildMaintenancePayload,
} from '@/lib/rooms-nursing-forms'
import { toast } from 'sonner'

type BedStatus = 'available' | 'occupied' | 'maintenance' | 'cleaning' | 'blocked'
type RoomType = 'ipd' | 'icu' | 'operation' | 'recovery' | 'emergency' | 'consultation'
type MaintStatus = 'completed' | 'in-progress' | 'scheduled' | 'requested'

interface Bed {
  id: string
  rawId: number
  bedNumber: string
  status: BedStatus
  patientName?: string | undefined
  patientInitials?: string | undefined
  admissionDate?: string | undefined
  admissionUuid?: string | undefined
  roomName?: string | undefined
}

interface RoomData {
  id: string
  rawId: number
  name: string
  type: RoomType
  floor: number
  rate: number
  beds: Bed[]
}

interface AdmittedPatient {
  id: string
  admissionUuid: string
  name: string
  initials: string
  roomName: string
  bedNumber: string
  bedRawId?: number | undefined
  doctor: string
  admitDate: string
  expectedDischarge: string
  condition: 'stable' | 'critical' | 'improving'
}

interface MaintenanceEntry {
  id: string
  uuid: string
  roomName: string
  description: string
  status: MaintStatus
  requestedBy: string
  date: string
  completedDate?: string | undefined
}

// ─── Helper Functions ────────────────────────────────────────────────────────

function getBedStatusColor(status: BedStatus): string {
  switch (status) {
    case 'available': return 'bg-emerald-500'
    case 'occupied': return 'bg-amber-500'
    case 'maintenance': return 'bg-rose-500'
    case 'cleaning': return 'bg-blue-500'
    default: return 'bg-gray-400'
  }
}

function getBedStatusBg(status: BedStatus): string {
  switch (status) {
    case 'available': return 'bg-emerald-50 border-emerald-200 hover:border-emerald-400 dark:bg-emerald-950/30 dark:border-emerald-800'
    case 'occupied': return 'bg-amber-50 border-amber-200 hover:border-amber-400 dark:bg-amber-950/30 dark:border-amber-800'
    case 'maintenance': return 'bg-rose-50 border-rose-200 hover:border-rose-400 dark:bg-rose-950/30 dark:border-rose-800'
    case 'cleaning': return 'bg-blue-50 border-blue-200 hover:border-blue-400 dark:bg-blue-950/30 dark:border-blue-800'
    default: return 'bg-gray-50 border-gray-200 dark:bg-gray-900'
  }
}

function getBedStatusTextColor(status: BedStatus): string {
  switch (status) {
    case 'available': return 'text-emerald-700 dark:text-emerald-400'
    case 'occupied': return 'text-amber-700 dark:text-amber-400'
    case 'maintenance': return 'text-rose-700 dark:text-rose-400'
    case 'cleaning': return 'text-blue-700 dark:text-blue-400'
    default: return 'text-gray-600'
  }
}

function getBedStatusLabel(status: BedStatus, isAr: boolean) {
  const map: Record<BedStatus, { en: string; ar: string }> = {
    available: { en: 'Available', ar: 'متاح' },
    occupied: { en: 'Occupied', ar: 'مشغول' },
    maintenance: { en: 'Maintenance', ar: 'صيانة' },
    cleaning: { en: 'Cleaning', ar: 'تنظيف' },
    blocked: { en: 'Blocked', ar: 'محظور' },
  }
  return map[status]?.[isAr ? 'ar' : 'en'] || status
}

function getTypeLabel(type: RoomType, isAr: boolean) {
  const map: Record<RoomType, { en: string; ar: string; color: string }> = {
    ipd: { en: 'IPD', ar: 'إقامة', color: 'bg-[#038387]/10 text-[#038387] border-[#038387]/20' },
    icu: { en: 'ICU', ar: 'العناية المركزة', color: 'bg-rose-500/10 text-rose-600 border-rose-200' },
    operation: { en: 'OR', ar: 'عمليات', color: 'bg-violet-500/10 text-violet-600 border-violet-200' },
    recovery: { en: 'Recovery', ar: 'التعافي', color: 'bg-cyan-500/10 text-cyan-600 border-cyan-200' },
    consultation: { en: 'Consult', ar: 'استشاري', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
    emergency: { en: 'ER', ar: 'الطوارئ', color: 'bg-amber-500/10 text-amber-600 border-amber-200' },
  }
  return map[type] || { en: type, ar: type, color: 'bg-gray-100 text-gray-600' }
}

function getConditionColor(condition: string) {
  switch (condition) {
    case 'stable': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
    case 'critical': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400'
    case 'improving': return 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-400'
    default: return 'bg-gray-100 text-gray-600'
  }
}

function getConditionLabel(condition: string, isAr: boolean) {
  const map: Record<string, { en: string; ar: string }> = {
    stable: { en: 'Stable', ar: 'مستقر' },
    critical: { en: 'Critical', ar: 'حرج' },
    improving: { en: 'Improving', ar: 'يتحسن' },
  }
  return map[condition]?.[isAr ? 'ar' : 'en'] || condition
}

function getMaintStatusLabel(status: MaintStatus, isAr: boolean) {
  const map: Record<MaintStatus, { en: string; ar: string; color: string; icon: typeof CheckCircle2 }> = {
    completed: { en: 'Completed', ar: 'مكتمل', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400', icon: CheckCircle2 },
    'in-progress': { en: 'In Progress', ar: 'قيد التنفيذ', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400', icon: Clock },
    scheduled: { en: 'Scheduled', ar: 'مجدول', color: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-400', icon: CalendarDays },
    requested: { en: 'Requested', ar: 'مطلوب', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400', icon: Clock },
  }
  return map[status] || { en: status, ar: status, color: 'bg-gray-100 text-gray-600', icon: AlertTriangle }
}

function getHeatColor(percent: number): string {
  if (percent >= 90) return 'bg-rose-500 text-white'
  if (percent >= 75) return 'bg-amber-500 text-white'
  if (percent >= 50) return 'bg-[#038387] text-white'
  if (percent >= 25) return 'bg-[#038387]/40 text-[#038387] dark:text-emerald-300'
  return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
}

function calcFloorOccupancy(rooms: RoomData[], floor: number) {
  const floorRooms = rooms.filter(r => r.floor === floor)
  const totalBeds = floorRooms.reduce((sum, r) => sum + r.beds.length, 0)
  const occupiedBeds = floorRooms.reduce((sum, r) => sum + r.beds.filter(b => b.status === 'occupied').length, 0)
  return totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0
}

// ─── Occupied Bed Actions Component ──────────────────────────────────────────
function OccupiedBedActions({ admissionUuid, isAr, onTransfer, onDischarge }: {
  admissionUuid: string
  isAr: boolean
  onTransfer: (uuid: string) => void
  onDischarge: (uuid: string) => void
}) {
  return (
    <>
      <Button variant="outline" className="w-full" onClick={() => onTransfer(admissionUuid)}>
        <ArrowRightLeft className="w-4 h-4 me-1" />
        {isAr ? 'نقل المريض' : 'Transfer'}
      </Button>
      <Button variant="destructive" className="w-full" onClick={() => onDischarge(admissionUuid)}>
        <LogOut className="w-4 h-4 me-1" />
        {isAr ? 'تسجيل خروج' : 'Discharge'}
      </Button>
    </>
  )
}

// ─── Bed Cell Component ──────────────────────────────────────────────────────
function BedCell({ bed, typeInfo, isAr, index, onSelect }: {
  bed: Bed
  typeInfo: ReturnType<typeof getTypeLabel>
  isAr: boolean
  index: number
  onSelect: (bed: Bed) => void
}) {  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.02, duration: 0.2 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(bed)}
      className={`relative rounded-xl border-2 p-3 cursor-pointer transition-all duration-200 min-h-[110px] flex flex-col justify-between ${getBedStatusBg(bed.status)} ${hovered ? 'shadow-md ring-2 ring-offset-1 ring-[#038387]/20 dark:ring-offset-gray-900' : ''}`}
    >
      <div className="flex items-center justify-between">
        <span className={`w-2.5 h-2.5 rounded-full ${getBedStatusColor(bed.status)}`} />
        <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${typeInfo.color}`}>
          {typeInfo[isAr ? 'ar' : 'en']}
        </span>
      </div>

      <div className="mt-1.5">
        <p className={`text-xs font-bold ${getBedStatusTextColor(bed.status)}`}>
          {isAr ? 'سرير' : 'Bed'} {bed.bedNumber}
        </p>
      </div>

      <AnimatePresence>
        {bed.status === 'occupied' && bed.patientName && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-1.5 pt-1.5 border-t border-current/10"
          >
            <div className="flex items-center gap-1.5">
              <div className={`w-6 h-6 rounded-full ${getBedStatusColor(bed.status)} flex items-center justify-center text-[9px] font-bold text-white shrink-0`}>
                {bed.patientInitials}
              </div>
              <p className="text-[10px] font-medium truncate text-foreground/80">{bed.patientName}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className={`text-[9px] font-medium mt-1 ${getBedStatusTextColor(bed.status)}`}>
        {getBedStatusLabel(bed.status, isAr)}
      </p>

      {bed.status === 'occupied' && (
        <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
        </span>
      )}
    </motion.div>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────
export function RoomsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all')
  const [selectedType, setSelectedType] = useState<RoomType | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSection, setActiveSection] = useState<'grid' | 'heatmap' | 'patients' | 'maintenance'>('grid')
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null)

  // Dialog States
  const [isAdmitOpen, setIsAdmitOpen] = useState(false)
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  const [isTransferOpen, setIsTransferOpen] = useState(false)
  const [isDischargeOpen, setIsDischargeOpen] = useState(false)
  const [isMaintCreateOpen, setIsMaintCreateOpen] = useState(false)

  // Form States
  const [admitForm, setAdmitForm] = useState({ patient_id: 0, bed_id: 0, reason: '', diagnosis: '', priority: 'routine' })
  const [assignForm, setAssignForm] = useState({ admissionUuid: '', bedId: 0, reason: '' })
  const [transferForm, setTransferForm] = useState({ admissionUuid: '', bedId: 0, reason: '' })
  const [dischargeForm, setDischargeForm] = useState({ admissionUuid: '', notes: '' })
  const [maintCreateForm, setMaintCreateForm] = useState({ bed_id: 0, description: '', priority: 'medium' as const })

  // Hooks
  const { data: apiRooms = [], isLoading: isLoadingRooms, isError: isErrorRooms } = useRooms()
  const { data: apiAdmissions = [], isLoading: isLoadingAdmitted } = useAdmissions()
  const { data: apiMaintenance = [], isLoading: isLoadingMaint } = useMaintenanceRequests()
  const { data: apiPatients = [] } = usePatients()

  const admitPatient = useAdmitPatient()
  const assignBed = useAssignBed()
  const transferPatient = useTransferPatient()
  const dischargePatient = useDischargePatient()
  const createMaintenance = useCreateMaintenanceRequest()
  const startMaintenance = useStartMaintenance()
  const completeMaintenance = useCompleteMaintenance()

  const roomsData: RoomData[] = useMemo(() => {
    if (apiRooms.length === 0) return []
    return apiRooms.map((r) => ({
      id: r.uuid,
      rawId: r.id,
      name: r.name,
      type: r.room_type,
      floor: r.floor,
      rate: r.daily_rate,
      beds: (r.beds || []).map((b) => {
        const admission = apiAdmissions.find(a => a.active_bed_assignment?.bed_id === b.id && (a.status === 'admitted' || a.status === 'transferred'))
        const patientName = admission?.patient_name || b.notes || undefined
        return {
          id: b.uuid,
          rawId: b.id,
          bedNumber: b.code,
          status: b.status,
          admissionUuid: admission?.uuid,
          roomName: r.name,
          ...(patientName ? { patientName } : {}),
          ...(patientName ? { patientInitials: patientName.split(' ').map((n: string) => n[0]).join('').slice(0, 2) } : {}),
        }
      }),
    }))
  }, [apiRooms, apiAdmissions])

  const availableBedsList = useMemo(() => {
    return roomsData.flatMap(r => r.beds).filter(b => b.status === 'available')
  }, [roomsData])

  const admittedPatients: AdmittedPatient[] = useMemo(() => {
    return apiAdmissions
      .filter((a) => a.status === 'admitted' || a.status === 'transferred')
      .map((a) => ({
        id: a.uuid,
        admissionUuid: a.uuid,
        name: a.patient_name || 'Patient',
        initials: (a.patient_name || 'P').split(' ').map((n: string) => n[0]).join('').slice(0, 2),
        roomName: a.active_bed_assignment?.bed?.room_name || 'Room',
        bedNumber: a.active_bed_assignment?.bed?.code || 'Bed',
        bedRawId: a.active_bed_assignment?.bed_id,
        doctor: a.doctor_name || 'Attending Doctor',
        admitDate: a.admitted_at ? a.admitted_at.split('T')[0] || '' : '',
        expectedDischarge: a.expected_discharge_at ? a.expected_discharge_at.split('T')[0] || '' : '',
        condition: 'stable' as const,
      }))
  }, [apiAdmissions])

  const maintenanceLog: MaintenanceEntry[] = useMemo(() => {
    return apiMaintenance.map((m) => {
      const entry: MaintenanceEntry = {
        id: m.uuid,
        uuid: m.uuid,
        roomName: m.room_name || m.bed_code || 'Facility',
        description: m.description,
        status: m.status === 'in_progress' ? 'in-progress' : (m.status as MaintStatus),
        requestedBy: m.requester_name || 'Staff',
        date: m.requested_at ? m.requested_at.split('T')[0] || '' : '',
        completedDate: m.completed_at ? m.completed_at.split('T')[0] || undefined : undefined,
      }
      return entry
    })
  }, [apiMaintenance])

  const allBeds = useMemo(() => roomsData.flatMap(r => r.beds), [roomsData])
  const totalRooms = roomsData.length
  const totalBeds = allBeds.length
  const totalOccupiedBeds = allBeds.filter(b => b.status === 'occupied').length
  const availableBeds = allBeds.filter(b => b.status === 'available').length
  const maintenanceBeds = allBeds.filter(b => b.status === 'maintenance').length
  const cleaningBeds = allBeds.filter(b => b.status === 'cleaning').length
  const occupancyRate = totalBeds > 0 ? Math.round((totalOccupiedBeds / totalBeds) * 100) : 0

  const floors = useMemo(() => [...new Set(roomsData.map(r => r.floor))].sort((a, b) => a - b), [roomsData])
  const floorOccupancy = useMemo(() =>
    floors.map(f => ({ floor: f, occupancy: calcFloorOccupancy(roomsData, f) })), [floors, roomsData])

  const filteredRooms = useMemo(() => {
    return roomsData.filter(r => {
      if (selectedFloor !== 'all' && r.floor !== selectedFloor) return false
      if (selectedType !== 'all' && r.type !== selectedType) return false
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        return r.name.toLowerCase().includes(q) || r.beds.some(b =>
          (b.patientName || '').toLowerCase().includes(q) || b.bedNumber.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [selectedFloor, selectedType, searchQuery, roomsData])

  const roomTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    roomsData.forEach(r => { counts[r.type] = (counts[r.type] || 0) + 1 })
    return counts
  }, [roomsData])

  const kpiCards = [
    { label: isAr ? 'إجمالي الغرف' : 'Total Rooms', value: totalRooms, icon: Building2, color: 'text-[#038387]', bg: 'bg-[#038387]/10', sub: `${totalBeds} ${isAr ? 'أسرة' : 'beds'}` },
    { label: isAr ? 'أسرة متاحة' : 'Available Beds', value: availableBeds, icon: DoorOpen, color: 'text-emerald-600', bg: 'bg-emerald-500/10', sub: `${isAr ? 'نسبة' : 'Rate'}: ${totalBeds > 0 ? Math.round((availableBeds / totalBeds) * 100) : 0}%` },
    { label: isAr ? 'أسرة مشغولة' : 'Occupied Beds', value: totalOccupiedBeds, icon: BedDouble, color: 'text-amber-600', bg: 'bg-amber-500/10', sub: `${isAr ? 'نسبة الإشغال' : 'Occupancy'}: ${occupancyRate}%` },
    { label: isAr ? 'صيانة / تنظيف' : 'Maint / Cleaning', value: maintenanceBeds + cleaningBeds, icon: Wrench, color: 'text-rose-600', bg: 'bg-rose-500/10', sub: `${maintenanceBeds} ${isAr ? 'صيانة' : 'maint'}, ${cleaningBeds} ${isAr ? 'تنظيف' : 'clean'}` },
  ]

  const roomTypes: { value: RoomType | 'all'; en: string; ar: string }[] = [
    { value: 'all', en: 'All Types', ar: 'الكل' },
    { value: 'ipd', en: 'IPD', ar: 'إقامة' },
    { value: 'icu', en: 'ICU', ar: 'العناية المركزة' },
    { value: 'operation', en: 'OR', ar: 'عمليات' },
    { value: 'recovery', en: 'Recovery', ar: 'التعافي' },
    { value: 'emergency', en: 'ER', ar: 'الطوارئ' },
    { value: 'consultation', en: 'Consultation', ar: 'استشاري' },
  ]

  // Handlers with Zod Client Validation
  const handleAdmitSubmit = () => {
    const result = buildAdmitPayload({
      patientId: admitForm.patient_id,
      bedId: admitForm.bed_id,
      reason: admitForm.reason,
      diagnosis: admitForm.diagnosis,
      priority: admitForm.priority,
    })
    if (!result.success) {
      toast.error(result.message)
      return
    }
    admitPatient.mutate(result.data, {
      onSuccess: () => {
        setIsAdmitOpen(false)
        setAdmitForm({ patient_id: 0, bed_id: 0, reason: '', diagnosis: '', priority: 'routine' })
        toast.success(isAr ? 'تم تنويم المريض بنجاح' : 'Patient admitted successfully')
      }
    })
  }

  const handleAssignBedSubmit = () => {
    const result = buildAssignBedPayload({
      admissionUuid: assignForm.admissionUuid,
      bedId: assignForm.bedId,
      reason: assignForm.reason,
    })
    if (!result.success) {
      toast.error(result.message)
      return
    }
    assignBed.mutate(result.data, {
      onSuccess: () => {
        setIsAssignOpen(false)
        setAssignForm({ admissionUuid: '', bedId: 0, reason: '' })
        toast.success(isAr ? 'تم تعيين السرير بنجاح' : 'Bed assigned successfully')
      }
    })
  }

  const handleTransferSubmit = () => {
    const result = buildTransferPayload({
      admissionUuid: transferForm.admissionUuid,
      bedId: transferForm.bedId,
      reason: transferForm.reason,
    })
    if (!result.success) {
      toast.error(result.message)
      return
    }
    transferPatient.mutate(result.data, {
      onSuccess: () => {
        setIsTransferOpen(false)
        setTransferForm({ admissionUuid: '', bedId: 0, reason: '' })
        toast.success(isAr ? 'تم نقل المريض بنجاح' : 'Patient transferred successfully')
      }
    })
  }

  const handleDischargeSubmit = () => {
    const result = buildDischargePayload({
      admissionUuid: dischargeForm.admissionUuid,
      notes: dischargeForm.notes,
    })
    if (!result.success) {
      toast.error(result.message)
      return
    }
    dischargePatient.mutate(result.data, {
      onSuccess: () => {
        setIsDischargeOpen(false)
        setDischargeForm({ admissionUuid: '', notes: '' })
        toast.success(isAr ? 'تم تسجيل خروج المريض بنجاح' : 'Patient discharged successfully')
      }
    })
  }

  const handleMaintCreateSubmit = () => {
    const result = buildMaintenancePayload({
      bedId: maintCreateForm.bed_id,
      description: maintCreateForm.description,
      priority: maintCreateForm.priority,
    })
    if (!result.success) {
      toast.error(result.message)
      return
    }
    createMaintenance.mutate(result.data, {
      onSuccess: () => {
        setIsMaintCreateOpen(false)
        setMaintCreateForm({ bed_id: 0, description: '', priority: 'medium' })
        toast.success(isAr ? 'تم إنشاء طلب الصيانة بنجاح' : 'Maintenance request created successfully')
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {isAr ? 'إدارة الغرف والأسرة' : 'Room & Bed Management'}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'مراقبة وإدارة الغرف والأسرة عبر الأجنحة والطوابق' : 'Monitor and manage hospital rooms and beds across floors and wards'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white" onClick={() => setIsAdmitOpen(true)}>
            <Plus className="w-4 h-4 me-2" />
            {isAr ? 'تنويم مريض' : 'Admit Patient'}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setIsMaintCreateOpen(true)}>
            <Hammer className="w-4 h-4 me-2 text-amber-600" />
            {isAr ? 'طلب صيانة' : 'Request Maintenance'}
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}>
              <Card className="kpi-card cursor-pointer hover-elevate">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">{kpi.label}</p>
                      <p className="text-3xl font-extrabold tracking-tight">{kpi.value}</p>
                      <p className="text-[10px] text-muted-foreground">{kpi.sub}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Overall Occupancy */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#038387]" />
                {isAr ? 'نسبة الإشغال العام' : 'Overall Occupancy'}
              </CardTitle>
              <Badge variant="outline" className="text-xs font-bold">{occupancyRate}%</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{isAr ? 'الأسرة المشغولة' : 'Occupied Beds'}</span>
                <span className="font-semibold">{totalOccupiedBeds} / {totalBeds}</span>
              </div>
              <Progress value={occupancyRate} className="h-3" />
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  {isAr ? 'متاح' : 'Available'} ({availableBeds})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  {isAr ? 'مشغول' : 'Occupied'} ({totalOccupiedBeds})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  {isAr ? 'صيانة' : 'Maintenance'} ({maintenanceBeds})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  {isAr ? 'تنظيف' : 'Cleaning'} ({cleaningBeds})
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Section Navigation Tabs */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <Tabs value={activeSection} onValueChange={(v) => setActiveSection(v as typeof activeSection)}>
          <TabsList className="grid w-full grid-cols-4 h-auto gap-1 p-1 bg-muted/50">
            <TabsTrigger value="grid" className="text-xs sm:text-sm py-2 gap-1.5 data-[state=active]:bg-[#038387] data-[state=active]:text-white">
              <LayoutGrid className="w-3.5 h-3.5 hidden sm:block" />
              {isAr ? 'خريطة الأسرة' : 'Bed Grid'}
            </TabsTrigger>
            <TabsTrigger value="heatmap" className="text-xs sm:text-sm py-2 gap-1.5 data-[state=active]:bg-[#038387] data-[state=active]:text-white">
              <ThermometerSun className="w-3.5 h-3.5 hidden sm:block" />
              {isAr ? 'خريطة حرارية' : 'Heat Map'}
            </TabsTrigger>
            <TabsTrigger value="patients" className="text-xs sm:text-sm py-2 gap-1.5 data-[state=active]:bg-[#038387] data-[state=active]:text-white">
              <Users className="w-3.5 h-3.5 hidden sm:block" />
              {isAr ? 'المرضى المقيمون' : 'Admitted'}
            </TabsTrigger>
            <TabsTrigger value="maintenance" className="text-xs sm:text-sm py-2 gap-1.5 data-[state=active]:bg-[#038387] data-[state=active]:text-white">
              <Hammer className="w-3.5 h-3.5 hidden sm:block" />
              {isAr ? 'سجل الصيانة' : 'Maint. Log'}
            </TabsTrigger>
          </TabsList>

          {/* ═══════════════ BED GRID VIEW ═══════════════ */}
          <div className="mt-4">
            <AnimatePresence mode="wait">
              {activeSection === 'grid' && (
                <motion.div key="grid" initial={{ opacity: 0, x: isAr ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isAr ? -20 : 20 }} className="space-y-4">
                  {/* Filters Bar */}
                  <Card>
                    <CardContent className="p-3">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                          <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
                          <input
                            type="text"
                            placeholder={isAr ? 'ابحث عن غرفة أو سرير أو مريض...' : 'Search room, bed, or patient...'}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-9 rounded-lg border border-border bg-background px-9 ps-9 text-sm focus:outline-none focus:ring-2 focus:ring-[#038387]/30 focus:border-[#038387]"
                          />
                        </div>

                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                          {(['all', ...floors] as const).map(f => (
                            <Button
                              key={String(f)}
                              variant={selectedFloor === f ? 'default' : 'outline'}
                              size="sm"
                              className={`h-8 text-xs shrink-0 ${selectedFloor === f ? 'bg-[#038387] hover:bg-[#038387]/90 text-white' : ''}`}
                              onClick={() => setSelectedFloor(f === 'all' ? 'all' : f)}
                            >
                              {f === 'all' ? (isAr ? 'الكل' : 'All') : `${isAr ? 'طابق' : 'F'} ${f}`}
                            </Button>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
                          <ScrollArea className="w-auto">
                            <div className="flex gap-1">
                              {roomTypes.map(t => (
                                <Button
                                  key={t.value}
                                  variant={selectedType === t.value ? 'default' : 'outline'}
                                  size="sm"
                                  className={`h-8 text-xs shrink-0 whitespace-nowrap ${selectedType === t.value ? 'bg-[#038387] hover:bg-[#038387]/90 text-white' : ''}`}
                                  onClick={() => setSelectedType(t.value)}
                                >
                                  {t[isAr ? 'ar' : 'en']}
                                  {t.value !== 'all' && roomTypeCounts[t.value] != null && (
                                    <Badge variant="secondary" className="ms-1.5 h-4 px-1.5 text-[9px] bg-white/20 text-current">{roomTypeCounts[t.value]}</Badge>
                                  )}
                                </Button>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Beds Grid for each floor */}
                  {isLoadingRooms ? (
                    <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">{isAr ? 'جاري تحميل الغرف...' : 'Loading rooms...'}</CardContent></Card>
                  ) : isErrorRooms ? (
                    <Card><CardContent className="p-8 text-center text-sm text-rose-500">{isAr ? 'حدث خطأ أثناء تحميل الغرف' : 'Error loading rooms data'}</CardContent></Card>
                  ) : filteredRooms.length === 0 ? (
                    <Card className="medical-card">
                      <CardContent className="p-8 text-center">
                        <Search className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
                        <p className="text-sm text-muted-foreground">{isAr ? 'لا توجد غرف تطابق البحث' : 'No rooms match your search'}</p>
                      </CardContent>
                    </Card>
                  ) : (
                    floors.map(floor => {
                      const floorRooms = filteredRooms.filter(r => r.floor === floor)
                      if (floorRooms.length === 0) return null
                      const floorOcc = calcFloorOccupancy(roomsData, floor)
                      return (
                        <motion.div key={floor} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: floor * 0.1 }}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                                <MapPin className="w-4 h-4 text-[#038387]" />
                              </div>
                              <div>
                                <h3 className="text-sm font-bold">
                                  {isAr ? 'الطابق' : 'Floor'} {floor}
                                </h3>
                                <p className="text-[10px] text-muted-foreground">
                                  {floorRooms.length} {isAr ? 'غرفة' : 'rooms'} · {floorRooms.reduce((s, r) => s + r.beds.length, 0)} {isAr ? 'سرير' : 'beds'}
                                </p>
                              </div>
                            </div>
                            <Badge className={`text-xs font-bold px-2.5 py-1 ${getHeatColor(floorOcc)}`}>
                              {floorOcc}% {isAr ? 'إشغال' : 'Occupancy'}
                            </Badge>
                          </div>

                          <div className="space-y-3">
                            {floorRooms.map(room => {
                              const typeInfo = getTypeLabel(room.type, isAr)
                              return (
                                <Card key={room.id} className="medical-card">
                                  <CardContent className="p-3 sm:p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                      <DoorOpen className="w-4 h-4 text-[#038387]" />
                                      <span className="text-sm font-bold">{room.name}</span>
                                      <Badge variant="secondary" className={`text-[10px] px-2 py-0 border ${typeInfo.color}`}>
                                        {typeInfo[isAr ? 'ar' : 'en']}
                                      </Badge>
                                      {room.rate > 0 && (
                                        <span className="text-[10px] text-muted-foreground ms-auto">
                                          ${room.rate}/{isAr ? 'ليلة' : 'night'}
                                        </span>
                                      )}
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                                      {room.beds.map((bed, bedIdx) => (
                                        <BedCell
                                          key={bed.id}
                                          bed={bed}
                                          typeInfo={typeInfo}
                                          isAr={isAr}
                                          index={bedIdx}
                                          onSelect={(b) => setSelectedBed(b)}
                                        />
                                      ))}
                                    </div>
                                  </CardContent>
                                </Card>
                              )
                            })}
                          </div>
                        </motion.div>
                      )
                    })
                  )}
                </motion.div>
              )}

              {/* ═══════════════ HEATMAP VIEW ═══════════════ */}
              {activeSection === 'heatmap' && (
                <motion.div key="heatmap" initial={{ opacity: 0, x: isAr ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isAr ? -20 : 20 }} className="space-y-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <ThermometerSun className="w-4 h-4 text-[#038387]" />
                        {isAr ? 'الخريطة الحرارية للإشغال حسب الطابق' : 'Occupancy Heat Map by Floor'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {floorOccupancy.map(({ floor, occupancy }) => {
                          const floorRooms = roomsData.filter(r => r.floor === floor)
                          const totalBedsF = floorRooms.reduce((s, r) => s + r.beds.length, 0)
                          const occBedsF = floorRooms.reduce((s, r) => s + r.beds.filter(b => b.status === 'occupied').length, 0)
                          return (
                            <div key={floor} className="p-4 rounded-xl border bg-card space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Building2 className="w-4 h-4 text-[#038387]" />
                                  <span className="text-sm font-bold">{isAr ? 'الطابق' : 'Floor'} {floor}</span>
                                  <span className="text-xs text-muted-foreground">({occBedsF}/{totalBedsF} {isAr ? 'أسرة' : 'beds'})</span>
                                </div>
                                <Badge className={`text-xs font-bold px-2.5 py-0.5 ${getHeatColor(occupancy)}`}>
                                  {occupancy}%
                                </Badge>
                              </div>
                              <Progress value={occupancy} className="h-2.5" />
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* ═══════════════ ADMITTED PATIENTS ═══════════════ */}
              {activeSection === 'patients' && (
                <motion.div key="patients" initial={{ opacity: 0, x: isAr ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isAr ? -20 : 20 }} className="space-y-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#038387]" />
                          {isAr ? 'المرضى المقيمون حالياً' : 'Currently Admitted Patients'}
                        </CardTitle>
                        <Badge variant="outline" className="text-xs font-bold">{admittedPatients.length} {isAr ? 'مريض' : 'patients'}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="max-h-[520px] overflow-y-auto custom-scrollbar">
                        <table className="w-full text-sm">
                          <thead className="sticky top-0 bg-background z-10">
                            <tr className="border-b text-xs text-muted-foreground">
                              <th className={`text-start p-3 font-medium ${isAr ? 'text-end' : 'text-start'}`}>{isAr ? 'المريض' : 'Patient'}</th>
                              <th className="text-start p-3 font-medium">{isAr ? 'الغرفة/السرير' : 'Room/Bed'}</th>
                              <th className="text-start p-3 font-medium hidden md:table-cell">{isAr ? 'الطبيب' : 'Doctor'}</th>
                              <th className="text-start p-3 font-medium hidden sm:table-cell">{isAr ? 'الحالة' : 'Condition'}</th>
                              <th className="text-start p-3 font-medium hidden lg:table-cell">{isAr ? 'تاريخ الدخول' : 'Admit Date'}</th>
                              <th className={`text-end p-3 font-medium ${isAr ? 'text-start' : 'text-end'}`}>{isAr ? 'إجراءات' : 'Actions'}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {admittedPatients.map((p, i) => (
                              <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                                <td className="p-3">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-full bg-[#038387] text-white flex items-center justify-center text-xs font-bold shrink-0">
                                      {p.initials}
                                    </div>
                                    <span className="font-medium text-sm">{p.name}</span>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className="flex items-center gap-1.5">
                                    <BedSingle className="w-3.5 h-3.5 text-muted-foreground" />
                                    <span className="text-xs">{p.bedNumber}</span>
                                    <span className="text-[10px] text-muted-foreground">· {p.roomName}</span>
                                  </div>
                                </td>
                                <td className="p-3 hidden md:table-cell">
                                  <span className="text-xs">{p.doctor}</span>
                                </td>
                                <td className="p-3 hidden sm:table-cell">
                                  <Badge className={`text-[10px] px-2 py-0.5 border-0 ${getConditionColor(p.condition)}`}>
                                    {getConditionLabel(p.condition, isAr)}
                                  </Badge>
                                </td>
                                <td className="p-3 hidden lg:table-cell">
                                  <span className="text-xs text-muted-foreground">{p.admitDate}</span>
                                </td>
                                <td className={`p-3 ${isAr ? 'text-start' : 'text-end'}`}>
                                  <div className="flex items-center justify-end gap-1.5">
                                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => { setTransferForm({ admissionUuid: p.admissionUuid, bedId: 0, reason: '' }); setIsTransferOpen(true); }}>
                                      <ArrowRightLeft className="w-3 h-3" />
                                      {isAr ? 'نقل' : 'Transfer'}
                                    </Button>
                                    <Button size="sm" variant="destructive" className="h-7 text-xs gap-1" onClick={() => { setDischargeForm({ admissionUuid: p.admissionUuid, notes: '' }); setIsDischargeOpen(true); }}>
                                      <LogOut className="w-3 h-3" />
                                      {isAr ? 'خروج' : 'Discharge'}
                                    </Button>
                                  </div>
                                </td>
                              </motion.tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* ═══════════════ MAINTENANCE LOG ═══════════════ */}
              {activeSection === 'maintenance' && (
                <motion.div key="maintenance" initial={{ opacity: 0, x: isAr ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isAr ? -20 : 20 }} className="space-y-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Hammer className="w-4 h-4 text-[#038387]" />
                          {isAr ? 'سجل أنشطة الصيانة' : 'Room Maintenance Log'}
                        </CardTitle>
                        <Badge variant="outline" className="text-xs font-bold">
                          {maintenanceLog.filter(m => m.status === 'in-progress' || m.status === 'requested').length} {isAr ? 'نشط' : 'active'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="max-h-[520px] overflow-y-auto custom-scrollbar">
                        <div className="divide-y">
                          {maintenanceLog.map((entry, i) => {
                            const statusInfo = getMaintStatusLabel(entry.status, isAr)
                            const StatusIcon = statusInfo.icon
                            return (
                              <motion.div key={entry.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="p-4 hover:bg-muted/30 transition-colors">
                                <div className="flex items-start gap-3">
                                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${statusInfo.color}`}>
                                    <StatusIcon className="w-4 h-4" />
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <p className="text-sm font-medium">{entry.description}</p>
                                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                          <span className="flex items-center gap-1"><DoorOpen className="w-3 h-3" />{entry.roomName}</span>
                                          <span>·</span>
                                          <span>{entry.requestedBy}</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2 shrink-0">
                                        <Badge className={`text-[10px] px-2 py-0.5 border-0 ${statusInfo.color}`}>
                                          {statusInfo[isAr ? 'ar' : 'en']}
                                        </Badge>
                                        {entry.status === 'requested' && (
                                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => startMaintenance.mutate({ uuid: entry.uuid })}>
                                            {isAr ? 'بدء' : 'Start'}
                                          </Button>
                                        )}
                                        {entry.status === 'in-progress' && (
                                          <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => completeMaintenance.mutate({ uuid: entry.uuid })}>
                                            {isAr ? 'إكمال' : 'Complete'}
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Tabs>
      </motion.div>

      {/* ═══════════════ ADMIT PATIENT DIALOG ═══════════════ */}
      <Dialog open={isAdmitOpen} onOpenChange={setIsAdmitOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? 'تنويم مريض جديد' : 'Admit Patient'}</DialogTitle>
            <DialogDescription>{isAr ? 'اختر المريض والسرير لتسجيل الدخول' : 'Select a registered patient and an available bed for admission.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'المريض' : 'Patient'}</label>
              <select
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={admitForm.patient_id}
                onChange={(e) => setAdmitForm({ ...admitForm, patient_id: Number(e.target.value) })}
              >
                <option value={0}>{isAr ? '-- اختر مريض --' : '-- Select Patient --'}</option>
                {apiPatients.map(p => (
                  <option key={p.id} value={p.rawId || p.id}>{p.name} ({p.mrn || p.nationalId})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'السرير المتاح (اختياري)' : 'Available Bed (Optional)'}</label>
              <select
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={admitForm.bed_id}
                onChange={(e) => setAdmitForm({ ...admitForm, bed_id: Number(e.target.value) })}
              >
                <option value={0}>{isAr ? '-- بدون سرير حالياً --' : '-- No Bed Assigned Yet --'}</option>
                {availableBedsList.map(b => (
                  <option key={b.id} value={b.rawId}>{b.roomName} - {b.bedNumber}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'سبب التنويم' : 'Reason for Admission'}</label>
              <textarea
                className="w-full h-20 rounded-md border border-input bg-background p-2 text-sm"
                placeholder={isAr ? 'اكتب سبب الدخول...' : 'Enter admission reason...'}
                value={admitForm.reason}
                onChange={(e) => setAdmitForm({ ...admitForm, reason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdmitOpen(false)}>{isAr ? 'إلغاء' : 'Cancel'}</Button>
            <Button className="bg-[#038387] hover:bg-[#038387]/90 text-white" disabled={admitPatient.isPending} onClick={handleAdmitSubmit}>
              {admitPatient.isPending ? (isAr ? 'جاري التنويم...' : 'Admitting...') : (isAr ? 'تأكيد التنويم' : 'Confirm Admission')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════════ ASSIGN BED DIALOG ═══════════════ */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? 'تعيين سرير لمريض' : 'Assign Bed'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'اختر السرير' : 'Select Bed'}</label>
              <select
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={assignForm.bedId}
                onChange={(e) => setAssignForm({ ...assignForm, bedId: Number(e.target.value) })}
              >
                <option value={0}>{isAr ? '-- اختر سرير متاح --' : '-- Select Available Bed --'}</option>
                {availableBedsList.map(b => (
                  <option key={b.id} value={b.rawId}>{b.roomName} - {b.bedNumber}</option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>{isAr ? 'إلغاء' : 'Cancel'}</Button>
            <Button className="bg-[#038387] text-white" disabled={assignBed.isPending} onClick={handleAssignBedSubmit}>
              {assignBed.isPending ? (isAr ? 'جاري التعيين...' : 'Assigning...') : (isAr ? 'تعيين' : 'Assign')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════════ TRANSFER PATIENT DIALOG ═══════════════ */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? 'نقل المريض إلى سرير آخر' : 'Transfer Patient'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'السرير الجديد' : 'New Bed'}</label>
              <select
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={transferForm.bedId}
                onChange={(e) => setTransferForm({ ...transferForm, bedId: Number(e.target.value) })}
              >
                <option value={0}>{isAr ? '-- اختر السرير المستهدف --' : '-- Select Target Bed --'}</option>
                {availableBedsList.map(b => (
                  <option key={b.id} value={b.rawId}>{b.roomName} - {b.bedNumber}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'سبب النقل' : 'Reason for Transfer'}</label>
              <input
                type="text"
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                placeholder={isAr ? 'أدخل سبب نقل المريض...' : 'Enter transfer reason...'}
                value={transferForm.reason}
                onChange={(e) => setTransferForm({ ...transferForm, reason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTransferOpen(false)}>{isAr ? 'إلغاء' : 'Cancel'}</Button>
            <Button className="bg-[#038387] text-white" disabled={transferPatient.isPending} onClick={handleTransferSubmit}>
              {transferPatient.isPending ? (isAr ? 'جاري النقل...' : 'Transferring...') : (isAr ? 'تأكيد النقل' : 'Confirm Transfer')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════════ DISCHARGE PATIENT DIALOG ═══════════════ */}
      <Dialog open={isDischargeOpen} onOpenChange={setIsDischargeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? 'تسجيل خروج مريض' : 'Discharge Patient'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'ملاحظات الخروج' : 'Discharge Notes'}</label>
              <textarea
                className="w-full h-20 rounded-md border border-input bg-background p-2 text-sm"
                placeholder={isAr ? 'أدخل ملاحظات وتعليمات الخروج...' : 'Enter discharge notes...'}
                value={dischargeForm.notes}
                onChange={(e) => setDischargeForm({ ...dischargeForm, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDischargeOpen(false)}>{isAr ? 'إلغاء' : 'Cancel'}</Button>
            <Button variant="destructive" disabled={dischargePatient.isPending} onClick={handleDischargeSubmit}>
              {dischargePatient.isPending ? (isAr ? 'جاري الخروج...' : 'Discharging...') : (isAr ? 'تأكيد الخروج' : 'Confirm Discharge')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════════ CREATE MAINTENANCE DIALOG ═══════════════ */}
      <Dialog open={isMaintCreateOpen} onOpenChange={setIsMaintCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? 'طلب صيانة جديد' : 'New Maintenance Request'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'السرير / الغرفة' : 'Bed / Room'}</label>
              <select
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={maintCreateForm.bed_id}
                onChange={(e) => setMaintCreateForm({ ...maintCreateForm, bed_id: Number(e.target.value) })}
              >
                <option value={0}>{isAr ? '-- اختر السرير --' : '-- Select Bed --'}</option>
                {allBeds.map(b => (
                  <option key={b.id} value={b.rawId}>{b.roomName} - {b.bedNumber}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">{isAr ? 'وصف العطل' : 'Problem Description'}</label>
              <textarea
                className="w-full h-20 rounded-md border border-input bg-background p-2 text-sm"
                placeholder={isAr ? 'صف المشكلة المطلوبة للصيانة...' : 'Describe maintenance issue...'}
                value={maintCreateForm.description}
                onChange={(e) => setMaintCreateForm({ ...maintCreateForm, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMaintCreateOpen(false)}>{isAr ? 'إلغاء' : 'Cancel'}</Button>
            <Button className="bg-[#038387] text-white" disabled={createMaintenance.isPending} onClick={handleMaintCreateSubmit}>
              {createMaintenance.isPending ? (isAr ? 'جاري الإرسال...' : 'Submitting...') : (isAr ? 'إرسال الطلب' : 'Submit Request')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════════ BED DETAILS MODAL ═══════════════ */}
      {selectedBed && (
        <Dialog open={!!selectedBed} onOpenChange={() => setSelectedBed(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-[#038387]" />
                {isAr ? 'تفاصيل السرير' : 'Bed Details'} - {selectedBed.bedNumber}
              </DialogTitle>
              <DialogDescription>{selectedBed.roomName}</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-2 text-sm">
              <div className="flex justify-between items-center py-1 border-b">
                <span className="text-muted-foreground">{isAr ? 'الحالة' : 'Status'}</span>
                <Badge className={getBedStatusBg(selectedBed.status)}>{getBedStatusLabel(selectedBed.status, isAr)}</Badge>
              </div>
              {selectedBed.patientName && (
                <div className="flex justify-between items-center py-1 border-b">
                  <span className="text-muted-foreground">{isAr ? 'المريض' : 'Patient'}</span>
                  <span className="font-semibold">{selectedBed.patientName}</span>
                </div>
              )}
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              {selectedBed.status === 'available' && (
                <Button className="bg-[#038387] text-white w-full" onClick={() => { setAdmitForm({ ...admitForm, bed_id: selectedBed.rawId }); setSelectedBed(null); setIsAdmitOpen(true); }}>
                  {isAr ? 'تنويم مريض في هذا السرير' : 'Admit Patient Here'}
                </Button>
              )}
              {selectedBed.status === 'occupied' && selectedBed.admissionUuid !== undefined && (
                <OccupiedBedActions
                  admissionUuid={selectedBed.admissionUuid}
                  isAr={isAr}
                  onTransfer={(uuid) => { setTransferForm({ admissionUuid: uuid, bedId: 0, reason: '' }); setSelectedBed(null); setIsTransferOpen(true); }}
                  onDischarge={(uuid) => { setDischargeForm({ admissionUuid: uuid, notes: '' }); setSelectedBed(null); setIsDischargeOpen(true); }}
                />
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
