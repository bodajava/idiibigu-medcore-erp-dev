'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BedDouble, DoorOpen, Wrench, Sparkles, Building2, Plus, Search, LayoutGrid, List,
  ChevronRight, Activity, ThermometerSun, Users, Clock, CheckCircle2, AlertTriangle,
  CalendarDays, Stethoscope, ArrowRight, ArrowLeft, Filter, MapPin, BedSingle,
  Hammer, Droplets, Eye
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo } from 'react'

import { useWards, useRooms, useBeds, useAdmissions, useMaintenanceRequests, useAdmitPatient, useTransferPatient, useDischargePatient, useCreateMaintenanceRequest } from '@/hooks/use-rooms-nursing-api'

type BedStatus = 'available' | 'occupied' | 'maintenance' | 'cleaning' | 'blocked'
type RoomType = 'ipd' | 'icu' | 'operation' | 'recovery' | 'emergency' | 'consultation'
type MaintStatus = 'completed' | 'in-progress' | 'scheduled' | 'requested'

interface Bed {
  id: string
  bedNumber: string
  status: BedStatus
  patientName?: string
  patientInitials?: string
  admissionDate?: string
}

interface RoomData {
  id: string
  name: string
  type: RoomType
  floor: number
  rate: number
  beds: Bed[]
}

interface AdmittedPatient {
  id: string
  name: string
  initials: string
  roomName: string
  bedNumber: string
  doctor: string
  admitDate: string
  expectedDischarge: string
  condition: 'stable' | 'critical' | 'improving'
}

interface MaintenanceEntry {
  id: string
  roomName: string
  description: string
  status: MaintStatus
  requestedBy: string
  date: string
  completedDate?: string | undefined
}

// ─── Mock Data ───────────────────────────────────────────────────────────────
const mockRoomsData: RoomData[] = [
  // Floor 1
  { id: 'R001', name: 'Consult-101', type: 'consultation', floor: 1, rate: 0,
    beds: [{ id: 'B001-1', bedNumber: '101-A', status: 'available' }] },
  { id: 'R002', name: 'Consult-102', type: 'consultation', floor: 1, rate: 0,
    beds: [{ id: 'B002-1', bedNumber: '102-A', status: 'occupied', patientName: 'Sarah Johnson', patientInitials: 'SJ', admissionDate: '2025-01-10' }] },
  { id: 'R011', name: 'ER-1', type: 'emergency', floor: 1, rate: 0,
    beds: [
      { id: 'B011-1', bedNumber: 'ER1-A', status: 'occupied', patientName: 'Hassan Ali', patientInitials: 'HA', admissionDate: '2025-01-14' },
      { id: 'B011-2', bedNumber: 'ER1-B', status: 'available' },
    ] },
  { id: 'R012', name: 'ER-2', type: 'emergency', floor: 1, rate: 0,
    beds: [
      { id: 'B012-1', bedNumber: 'ER2-A', status: 'available' },
      { id: 'B012-2', bedNumber: 'ER2-B', status: 'cleaning' },
    ] },
  { id: 'R018', name: 'Consult-103', type: 'consultation', floor: 1, rate: 0,
    beds: [{ id: 'B018-1', bedNumber: '103-A', status: 'occupied', patientName: 'Maria Garcia', patientInitials: 'MG', admissionDate: '2025-01-13' }] },
  { id: 'R019', name: 'ER-Triage', type: 'emergency', floor: 1, rate: 0,
    beds: [
      { id: 'B019-1', bedNumber: 'TR-A', status: 'available' },
    ] },
  // Floor 2
  { id: 'R003', name: 'Ward A-201', type: 'ipd', floor: 2, rate: 800,
    beds: [
      { id: 'B003-1', bedNumber: '201-A', status: 'occupied', patientName: 'Ahmed Nasser', patientInitials: 'AN', admissionDate: '2025-01-08' },
      { id: 'B003-2', bedNumber: '201-B', status: 'occupied', patientName: 'Fatima Omar', patientInitials: 'FO', admissionDate: '2025-01-09' },
      { id: 'B003-3', bedNumber: '201-C', status: 'occupied', patientName: 'David Chen', patientInitials: 'DC', admissionDate: '2025-01-11' },
      { id: 'B003-4', bedNumber: '201-D', status: 'available' },
    ] },
  { id: 'R004', name: 'Ward A-202', type: 'ipd', floor: 2, rate: 800,
    beds: [
      { id: 'B004-1', bedNumber: '202-A', status: 'occupied', patientName: 'Lisa Park', patientInitials: 'LP', admissionDate: '2025-01-07' },
      { id: 'B004-2', bedNumber: '202-B', status: 'occupied', patientName: 'Omar Saeed', patientInitials: 'OS', admissionDate: '2025-01-10' },
      { id: 'B004-3', bedNumber: '202-C', status: 'occupied', patientName: 'Elena Volkov', patientInitials: 'EV', admissionDate: '2025-01-12' },
      { id: 'B004-4', bedNumber: '202-D', status: 'occupied', patientName: 'Raj Patel', patientInitials: 'RP', admissionDate: '2025-01-12' },
    ] },
  { id: 'R008', name: 'OR-1', type: 'operation', floor: 2, rate: 0,
    beds: [{ id: 'B008-1', bedNumber: 'OR1-A', status: 'cleaning' }] },
  { id: 'R009', name: 'OR-2', type: 'operation', floor: 2, rate: 0,
    beds: [{ id: 'B009-1', bedNumber: 'OR2-A', status: 'occupied', patientName: 'James Wilson', patientInitials: 'JW', admissionDate: '2025-01-14' }] },
  { id: 'R010', name: 'Recovery-1', type: 'recovery', floor: 2, rate: 500,
    beds: [
      { id: 'B010-1', bedNumber: 'RC1-A', status: 'occupied', patientName: 'Yuki Tanaka', patientInitials: 'YT', admissionDate: '2025-01-13' },
      { id: 'B010-2', bedNumber: 'RC1-B', status: 'available' },
    ] },
  { id: 'R014', name: 'OR-3', type: 'operation', floor: 2, rate: 0,
    beds: [{ id: 'B014-1', bedNumber: 'OR3-A', status: 'available' }] },
  { id: 'R015', name: 'Recovery-2', type: 'recovery', floor: 2, rate: 500,
    beds: [
      { id: 'B015-1', bedNumber: 'RC2-A', status: 'maintenance' },
      { id: 'B015-2', bedNumber: 'RC2-B', status: 'available' },
    ] },
  { id: 'R016', name: 'Ward B-203', type: 'ipd', floor: 2, rate: 800,
    beds: [
      { id: 'B016-1', bedNumber: '203-A', status: 'occupied', patientName: 'Amira Hussein', patientInitials: 'AH', admissionDate: '2025-01-06' },
      { id: 'B016-2', bedNumber: '203-B', status: 'occupied', patientName: 'Khalid Mansour', patientInitials: 'KM', admissionDate: '2025-01-09' },
      { id: 'B016-3', bedNumber: '203-C', status: 'available' },
      { id: 'B016-4', bedNumber: '203-D', status: 'available' },
    ] },
  // Floor 3
  { id: 'R005', name: 'Ward C-301', type: 'ipd', floor: 3, rate: 1000,
    beds: [
      { id: 'B005-1', bedNumber: '301-A', status: 'occupied', patientName: 'Sophia Brown', patientInitials: 'SB', admissionDate: '2025-01-05' },
      { id: 'B005-2', bedNumber: '301-B', status: 'occupied', patientName: 'Muhammad Al-Farsi', patientInitials: 'MA', admissionDate: '2025-01-08' },
      { id: 'B005-3', bedNumber: '301-C', status: 'available' },
      { id: 'B005-4', bedNumber: '301-D', status: 'available' },
    ] },
  { id: 'R006', name: 'ICU-1', type: 'icu', floor: 3, rate: 2500,
    beds: [{ id: 'B006-1', bedNumber: 'ICU1-A', status: 'occupied', patientName: 'Robert Taylor', patientInitials: 'RT', admissionDate: '2025-01-04' }] },
  { id: 'R007', name: 'ICU-2', type: 'icu', floor: 3, rate: 2500,
    beds: [{ id: 'B007-1', bedNumber: 'ICU2-A', status: 'available' }] },
  { id: 'R013', name: 'ICU-3', type: 'icu', floor: 3, rate: 2500,
    beds: [{ id: 'B013-1', bedNumber: 'ICU3-A', status: 'maintenance' }] },
  { id: 'R017', name: 'Ward C-302', type: 'ipd', floor: 3, rate: 1000,
    beds: [
      { id: 'B017-1', bedNumber: '302-A', status: 'occupied', patientName: 'Noor Al-Rashid', patientInitials: 'NA', admissionDate: '2025-01-11' },
      { id: 'B017-2', bedNumber: '302-B', status: 'occupied', patientName: 'Peter Schmidt', patientInitials: 'PS', admissionDate: '2025-01-13' },
      { id: 'B017-3', bedNumber: '302-C', status: 'cleaning' },
      { id: 'B017-4', bedNumber: '302-D', status: 'available' },
    ] },
  { id: 'R020', name: 'Ward D-303', type: 'ipd', floor: 3, rate: 1000,
    beds: [
      { id: 'B020-1', bedNumber: '303-A', status: 'available' },
      { id: 'B020-2', bedNumber: '303-B', status: 'available' },
      { id: 'B020-3', bedNumber: '303-C', status: 'available' },
      { id: 'B020-4', bedNumber: '303-D', status: 'available' },
    ] },
]

const mockAdmittedPatients: AdmittedPatient[] = [
  { id: 'AP001', name: 'Ahmed Nasser', initials: 'AN', roomName: 'Ward A-201', bedNumber: '201-A', doctor: 'Dr. Khalil', admitDate: '2025-01-08', expectedDischarge: '2025-01-20', condition: 'improving' },
  { id: 'AP002', name: 'Fatima Omar', initials: 'FO', roomName: 'Ward A-201', bedNumber: '201-B', doctor: 'Dr. Rashid', admitDate: '2025-01-09', expectedDischarge: '2025-01-22', condition: 'stable' },
  { id: 'AP003', name: 'David Chen', initials: 'DC', roomName: 'Ward A-201', bedNumber: '201-C', doctor: 'Dr. Khalil', admitDate: '2025-01-11', expectedDischarge: '2025-01-25', condition: 'stable' },
  { id: 'AP004', name: 'Lisa Park', initials: 'LP', roomName: 'Ward A-202', bedNumber: '202-A', doctor: 'Dr. Sameera', admitDate: '2025-01-07', expectedDischarge: '2025-01-18', condition: 'improving' },
  { id: 'AP005', name: 'Omar Saeed', initials: 'OS', roomName: 'Ward A-202', bedNumber: '202-B', doctor: 'Dr. Sameera', admitDate: '2025-01-10', expectedDischarge: '2025-01-24', condition: 'critical' },
  { id: 'AP006', name: 'Elena Volkov', initials: 'EV', roomName: 'Ward A-202', bedNumber: '202-C', doctor: 'Dr. Rashid', admitDate: '2025-01-12', expectedDischarge: '2025-01-26', condition: 'stable' },
  { id: 'AP007', name: 'Raj Patel', initials: 'RP', roomName: 'Ward A-202', bedNumber: '202-D', doctor: 'Dr. Khalil', admitDate: '2025-01-12', expectedDischarge: '2025-01-19', condition: 'improving' },
  { id: 'AP008', name: 'Amira Hussein', initials: 'AH', roomName: 'Ward B-203', bedNumber: '203-A', doctor: 'Dr. Sameera', admitDate: '2025-01-06', expectedDischarge: '2025-01-17', condition: 'improving' },
  { id: 'AP009', name: 'Khalid Mansour', initials: 'KM', roomName: 'Ward B-203', bedNumber: '203-B', doctor: 'Dr. Rashid', admitDate: '2025-01-09', expectedDischarge: '2025-01-23', condition: 'stable' },
  { id: 'AP010', name: 'Sophia Brown', initials: 'SB', roomName: 'Ward C-301', bedNumber: '301-A', doctor: 'Dr. Sameera', admitDate: '2025-01-05', expectedDischarge: '2025-01-16', condition: 'improving' },
  { id: 'AP011', name: 'Muhammad Al-Farsi', initials: 'MA', roomName: 'Ward C-301', bedNumber: '301-B', doctor: 'Dr. Khalil', admitDate: '2025-01-08', expectedDischarge: '2025-01-21', condition: 'critical' },
  { id: 'AP012', name: 'Robert Taylor', initials: 'RT', roomName: 'ICU-1', bedNumber: 'ICU1-A', doctor: 'Dr. Rashid', admitDate: '2025-01-04', expectedDischarge: '2025-01-28', condition: 'critical' },
  { id: 'AP013', name: 'Noor Al-Rashid', initials: 'NA', roomName: 'Ward C-302', bedNumber: '302-A', doctor: 'Dr. Sameera', admitDate: '2025-01-11', expectedDischarge: '2025-01-25', condition: 'stable' },
  { id: 'AP014', name: 'Peter Schmidt', initials: 'PS', roomName: 'Ward C-302', bedNumber: '302-B', doctor: 'Dr. Khalil', admitDate: '2025-01-13', expectedDischarge: '2025-01-27', condition: 'stable' },
  { id: 'AP015', name: 'Hassan Ali', initials: 'HA', roomName: 'ER-1', bedNumber: 'ER1-A', doctor: 'Dr. Rashid', admitDate: '2025-01-14', expectedDischarge: '2025-01-15', condition: 'stable' },
]

const mockMaintenanceLog: MaintenanceEntry[] = [
  { id: 'M001', roomName: 'OR-1', description: 'Surgical light replacement and sterilization deep clean', status: 'in-progress', requestedBy: 'Dr. Sameera', date: '2025-01-14' },
  { id: 'M002', roomName: 'ICU-3', description: 'Ventilator system calibration and bed rail repair', status: 'in-progress', requestedBy: 'Dr. Rashid', date: '2025-01-13' },
  { id: 'M003', roomName: 'Recovery-2', description: 'Monitor mounting bracket replacement', status: 'in-progress', requestedBy: 'Nurse Fatima', date: '2025-01-14' },
  { id: 'M004', roomName: 'Ward A-201', description: 'HVAC filter replacement and air quality check', status: 'completed', requestedBy: 'Facilities', date: '2025-01-10', completedDate: '2025-01-11' },
  { id: 'M005', roomName: 'OR-2', description: 'Annual surgical table hydraulic service', status: 'completed', requestedBy: 'Dr. Khalil', date: '2025-01-08', completedDate: '2025-01-09' },
  { id: 'M006', roomName: 'ER-2', description: 'Emergency lighting system inspection', status: 'scheduled', requestedBy: 'Safety Dept', date: '2025-01-20' },
]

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

// ─── Floor occupancy calculation ──────────────────────────────────────────
function calcFloorOccupancy(rooms: RoomData[], floor: number) {
  const floorRooms = rooms.filter(r => r.floor === floor)
  const totalBeds = floorRooms.reduce((sum, r) => sum + r.beds.length, 0)
  const occupiedBeds = floorRooms.reduce((sum, r) => sum + r.beds.filter(b => b.status === 'occupied').length, 0)
  return totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0
}

// ─── Bed Cell Component ──────────────────────────────────────────────────────
function BedCell({ bed, typeInfo, isAr, index }: {
  bed: Bed
  typeInfo: ReturnType<typeof getTypeLabel>
  isAr: boolean
  index: number
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.02, duration: 0.2 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative rounded-xl border-2 p-3 cursor-pointer transition-all duration-200 min-h-[110px] flex flex-col justify-between ${getBedStatusBg(bed.status)} ${hovered ? 'shadow-md ring-2 ring-offset-1 ring-[#038387]/20 dark:ring-offset-gray-900' : ''}`}
    >
      {/* Status dot */}
      <div className="flex items-center justify-between">
        <span className={`w-2.5 h-2.5 rounded-full ${getBedStatusColor(bed.status)}`} />
        <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${typeInfo.color}`}>
          {typeInfo[isAr ? 'ar' : 'en']}
        </span>
      </div>

      {/* Bed number */}
      <div className="mt-1.5">
        <p className={`text-xs font-bold ${getBedStatusTextColor(bed.status)}`}>
          {isAr ? 'سرير' : 'Bed'} {bed.bedNumber}
        </p>
      </div>

      {/* Patient info (if occupied) */}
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

      {/* Status label */}
      <p className={`text-[9px] font-medium mt-1 ${getBedStatusTextColor(bed.status)}`}>
        {getBedStatusLabel(bed.status, isAr)}
      </p>

      {/* Occupied pulse indicator */}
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
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null)

  const { data: apiRooms = [] } = useRooms()
  const { data: apiAdmissions = [] } = useAdmissions()
  const { data: apiMaintenance = [] } = useMaintenanceRequests()

  const roomsData: RoomData[] = useMemo(() => {
    if (apiRooms.length === 0) return []
    return apiRooms.map((r) => ({
      id: r.uuid,
      name: r.name,
      type: r.room_type,
      floor: r.floor,
      rate: r.daily_rate,
      beds: (r.beds || []).map((b) => {
        const patientName = b.notes || undefined
        return {
          id: b.uuid,
          bedNumber: b.code,
          status: b.status,
          ...(patientName ? { patientName } : {}),
          ...(patientName ? { patientInitials: patientName.split(' ').map((n: string) => n[0]).join('').slice(0, 2) } : {}),
        }
      }),
    }))
  }, [apiRooms])

  const admittedPatients: AdmittedPatient[] = useMemo(() => {
    return apiAdmissions
      .filter((a) => a.status === 'admitted' || a.status === 'transferred')
      .map((a) => ({
        id: a.uuid,
        name: a.patient_name || 'Patient',
        initials: (a.patient_name || 'P').split(' ').map((n: string) => n[0]).join('').slice(0, 2),
        roomName: a.active_bed_assignment?.bed?.room_name || 'Room',
        bedNumber: a.active_bed_assignment?.bed?.code || 'Bed',
        doctor: a.doctor_name || 'Attending Doctor',
        admitDate: a.admitted_at.split('T')[0] || '',
        expectedDischarge: a.expected_discharge_at ? a.expected_discharge_at.split('T')[0] || '' : '',
        condition: 'stable' as const,
      }))
  }, [apiAdmissions])

  const maintenanceLog: MaintenanceEntry[] = useMemo(() => {
    return apiMaintenance.map((m) => {
      const entry: MaintenanceEntry = {
        id: m.uuid,
        roomName: m.room_name || m.bed_code || 'Room/Bed',
        description: m.description,
        status: m.status === 'in_progress' ? 'in-progress' : m.status === 'completed' ? 'completed' : 'scheduled',
        requestedBy: m.requester_name || 'Staff',
        date: m.requested_at.split('T')[0] || '',
      }
      if (m.completed_at) {
        entry.completedDate = m.completed_at.split('T')[0]
      }
      return entry
    })
  }, [apiMaintenance])

  // ─── Computed values ──────────────────────────────────────────────────────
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

  // Filtered rooms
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
  }, [selectedFloor, selectedType, searchQuery])

  // Room type counts
  const roomTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    mockRoomsData.forEach(r => { counts[r.type] = (counts[r.type] || 0) + 1 })
    return counts
  }, [])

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

  // ─── Render ───────────────────────────────────────────────────────────────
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
          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
            <Plus className="w-4 h-4 me-2" />
            {isAr ? 'إضافة غرفة' : 'Add Room'}
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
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
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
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
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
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
                        {/* Search */}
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

                        {/* Floor Selector */}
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

                        {/* Room Type Filter */}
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

                  {/* Legend */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground px-1">
                    <span className="font-medium">{isAr ? 'دليل الألوان:' : 'Legend:'}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-emerald-500" />
                      {isAr ? 'متاح' : 'Available'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-amber-500" />
                      {isAr ? 'مشغول' : 'Occupied'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-rose-500" />
                      {isAr ? 'صيانة' : 'Maintenance'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-blue-500" />
                      {isAr ? 'تنظيف' : 'Cleaning'}
                    </div>
                  </div>

                  {/* Floor Map - Beds Grid */}
                  {filteredRooms.length === 0 ? (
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
                      const floorOcc = calcFloorOccupancy(mockRoomsData, floor)
                      return (
                        <motion.div key={floor} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: floor * 0.1 }}>
                          {/* Floor Header */}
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

                          {/* Beds Grid for this floor */}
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

              {/* ═══════════════ HEAT MAP VIEW ═══════════════ */}
              {activeSection === 'heatmap' && (
                <motion.div key="heatmap" initial={{ opacity: 0, x: isAr ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isAr ? -20 : 20 }} className="space-y-6">
                  {/* Floor Heat Map */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <ThermometerSun className="w-4 h-4 text-[#038387]" />
                        {isAr ? 'خريطة حرارية لنسبة الإشغال' : 'Occupancy Heat Map by Floor'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {floorOccupancy.map(({ floor, occupancy }) => {
                          const floorRooms = mockRoomsData.filter(r => r.floor === floor)
                          const totalBedsF = floorRooms.reduce((s, r) => s + r.beds.length, 0)
                          const occBedsF = floorRooms.reduce((s, r) => s + r.beds.filter(b => b.status === 'occupied').length, 0)
                          return (
                            <div key={floor} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${getHeatColor(occupancy)}`}>
                                    {isAr ? 'ط' : 'F'}{floor}
                                  </div>
                                  <span className="text-sm font-medium">
                                    {isAr ? 'الطابق' : 'Floor'} {floor}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    ({floorRooms.length} {isAr ? 'غرفة' : 'rooms'}, {totalBedsF} {isAr ? 'سرير' : 'beds'})
                                  </span>
                                </div>
                                <Badge className={`text-xs font-bold px-2.5 py-1 ${getHeatColor(occupancy)}`}>
                                  {occBedsF}/{totalBedsF} ({occupancy}%)
                                </Badge>
                              </div>
                              <Progress value={occupancy} className="h-3" />
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Room-level Heat Map Grid */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Eye className="w-4 h-4 text-[#038387]" />
                        {isAr ? 'خريطة الغرف التفصيلية' : 'Detailed Room Heat Map'}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {isAr ? 'كل خلية تمثل غرفة — حجم ولون الخلية يعكس نسبة الإشغال' : 'Each cell represents a room — size and color reflect occupancy'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {floors.map(floor => {
                          const floorRooms = mockRoomsData.filter(r => r.floor === floor)
                          return (
                            <div key={floor}>
                              <p className="text-xs font-semibold text-muted-foreground mb-2">
                                {isAr ? 'الطابق' : 'Floor'} {floor}
                              </p>
                              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                                {floorRooms.map(room => {
                                  const occ = room.beds.length > 0
                                    ? Math.round((room.beds.filter(b => b.status === 'occupied').length / room.beds.length) * 100)
                                    : 0
                                  const typeInfo = getTypeLabel(room.type, isAr)
                                  return (
                                    <motion.div
                                      key={room.id}
                                      whileHover={{ scale: 1.05 }}
                                      whileTap={{ scale: 0.98 }}
                                      className={`rounded-xl p-3 text-center border cursor-pointer transition-colors ${getHeatColor(occ)}`}
                                    >
                                      <p className="text-xs font-bold">{room.name.replace(/^(Ward|ICU|OR|ER|Recovery|Consult)-?/, '')}</p>
                                      <p className="text-[9px] opacity-80 mt-0.5">{typeInfo[isAr ? 'ar' : 'en']}</p>
                                      <p className="text-lg font-extrabold mt-1">{occ}%</p>
                                      <p className="text-[9px] opacity-70">
                                        {room.beds.filter(b => b.status === 'occupied').length}/{room.beds.length}
                                      </p>
                                    </motion.div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Heat scale legend */}
                  <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <span>{isAr ? 'منخفض' : 'Low'}</span>
                    <div className="flex gap-0.5">
                      {[10, 25, 40, 55, 70, 85, 95].map(v => (
                        <div key={v} className={`w-8 h-4 rounded-sm ${getHeatColor(v)}`} />
                      ))}
                    </div>
                    <span>{isAr ? 'مرتفع' : 'High'}</span>
                  </div>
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
                        <Badge variant="outline" className="text-xs font-bold">{mockAdmittedPatients.length} {isAr ? 'مريض' : 'patients'}</Badge>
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
                              <th className={`text-end p-3 font-medium ${isAr ? 'text-start' : 'text-end'}`}>{isAr ? 'موعد الخروج' : 'Discharge'}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {mockAdmittedPatients.map((p, i) => (
                              <motion.tr
                                key={p.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: i * 0.03 }}
                                className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                              >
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
                                  <div className="flex items-center gap-1.5">
                                    <Stethoscope className="w-3 h-3 text-muted-foreground" />
                                    <span className="text-xs">{p.doctor}</span>
                                  </div>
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
                                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 font-medium">
                                    <CalendarDays className="w-3 h-3 me-1" />
                                    {p.expectedDischarge}
                                  </Badge>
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
                          {mockMaintenanceLog.filter(m => m.status === 'in-progress').length} {isAr ? 'نشط' : 'active'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="max-h-[520px] overflow-y-auto custom-scrollbar">
                        <div className="divide-y">
                          {mockMaintenanceLog.map((entry, i) => {
                            const statusInfo = getMaintStatusLabel(entry.status, isAr)
                            const StatusIcon = statusInfo.icon
                            return (
                              <motion.div
                                key={entry.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="p-4 hover:bg-muted/30 transition-colors cursor-pointer group"
                              >
                                <div className="flex items-start gap-3">
                                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${statusInfo.color}`}>
                                    <StatusIcon className="w-4 h-4" />
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <p className="text-sm font-medium">{entry.description}</p>
                                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                          <span className="flex items-center gap-1">
                                            <DoorOpen className="w-3 h-3" />
                                            {entry.roomName}
                                          </span>
                                          <span>·</span>
                                          <span>{entry.requestedBy}</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2 shrink-0">
                                        <Badge className={`text-[10px] px-2 py-0.5 border-0 ${statusInfo.color}`}>
                                          {statusInfo[isAr ? 'ar' : 'en']}
                                        </Badge>
                                        {isAr ? <ArrowLeft className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" /> : <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                                      <span className="flex items-center gap-1">
                                        <CalendarDays className="w-3 h-3" />
                                        {isAr ? 'تاريخ الطلب:' : 'Requested'}: {entry.date}
                                      </span>
                                      {entry.completedDate && (
                                        <span className="flex items-center gap-1">
                                          <CheckCircle2 className="w-3 h-3" />
                                          {isAr ? 'مكتمل:' : 'Completed'}: {entry.completedDate}
                                        </span>
                                      )}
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

                  {/* Maintenance Summary */}
                  <div className="grid grid-cols-3 gap-3">
                    <Card className="medical-card">
                      <CardContent className="p-4 text-center">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        </div>
                        <p className="text-2xl font-extrabold">{mockMaintenanceLog.filter(m => m.status === 'completed').length}</p>
                        <p className="text-xs text-muted-foreground">{isAr ? 'مكتمل' : 'Completed'}</p>
                      </CardContent>
                    </Card>
                    <Card className="medical-card">
                      <CardContent className="p-4 text-center">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center mx-auto mb-2">
                          <Clock className="w-5 h-5 text-amber-600" />
                        </div>
                        <p className="text-2xl font-extrabold">{mockMaintenanceLog.filter(m => m.status === 'in-progress').length}</p>
                        <p className="text-xs text-muted-foreground">{isAr ? 'قيد التنفيذ' : 'In Progress'}</p>
                      </CardContent>
                    </Card>
                    <Card className="medical-card">
                      <CardContent className="p-4 text-center">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center mx-auto mb-2">
                          <CalendarDays className="w-5 h-5 text-sky-600" />
                        </div>
                        <p className="text-2xl font-extrabold">{mockMaintenanceLog.filter(m => m.status === 'scheduled').length}</p>
                        <p className="text-xs text-muted-foreground">{isAr ? 'مجدول' : 'Scheduled'}</p>
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Tabs>
      </motion.div>
    </div>
  )
}
