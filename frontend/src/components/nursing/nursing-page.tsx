'use client'

import { useAppStore } from '@/store/app-store'
import { useAdmissions, useVitals, useRecordVitals, useCreateNursingNote } from '@/hooks/use-rooms-nursing-api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  HeartPulse, Clock, Pill, Thermometer, Activity, AlertCircle,
  CheckCircle2, Timer, ClipboardList, UserRound, Flame, Sun, Moon,
  Phone, FileText, Syringe,
  AlertTriangle, Eye, ShieldAlert, UserCheck, BedDouble, Stethoscope as StethoscopeIcon,
  Handshake, XCircle, Circle
} from 'lucide-react'
import { motion } from 'framer-motion'

// =============================================
// MOCK DATA
// =============================================

const assignedPatients = [
  { id: 'P001', name: 'Sarah Johnson', initials: 'SJ', room: '201', bed: 'A', doctor: 'Dr. Emily Carter', status: 'stable', gender: 'female' as const, age: 45, condition: 'Post-op recovery', admitDate: '2024-01-15' },
  { id: 'P004', name: 'James Wilson', initials: 'JW', room: '203', bed: 'B', doctor: 'Dr. Ahmed Hassan', status: 'critical', gender: 'male' as const, age: 62, condition: 'Cardiac monitoring', admitDate: '2024-01-12' },
  { id: 'P002', name: 'Ahmed Al-Rashid', initials: 'AR', room: '205', bed: 'A', doctor: 'Dr. Sara Al-Mansouri', status: 'warning', gender: 'male' as const, age: 38, condition: 'Post-surgical wound care', admitDate: '2024-01-18' },
  { id: 'P008', name: 'Mohammed Al-Farsi', initials: 'MF', room: '207', bed: 'C', doctor: 'Dr. Emily Carter', status: 'warning', gender: 'male' as const, age: 55, condition: 'Diabetes management', admitDate: '2024-01-20' },
  { id: 'P010', name: 'Fatima Khalid', initials: 'FK', room: '210', bed: 'A', doctor: 'Dr. Ahmed Hassan', status: 'stable', gender: 'female' as const, age: 30, condition: 'Prenatal monitoring', admitDate: '2024-01-22' },
  { id: 'P012', name: 'David Chen', initials: 'DC', room: '212', bed: 'B', doctor: 'Dr. Sara Al-Mansouri', status: 'stable', gender: 'male' as const, age: 48, condition: 'Respiratory therapy', admitDate: '2024-01-19' },
  { id: 'P015', name: 'Noor Al-Sayed', initials: 'NA', room: '215', bed: 'A', doctor: 'Dr. Emily Carter', status: 'warning', gender: 'female' as const, age: 67, condition: 'Post-fracture rehab', admitDate: '2024-01-10' },
  { id: 'P018', name: 'Robert Martinez', initials: 'RM', room: '218', bed: 'C', doctor: 'Dr. Ahmed Hassan', status: 'stable', gender: 'male' as const, age: 73, condition: 'Cardiac observation', admitDate: '2024-01-21' },
]

const kanbanColumns = [
  {
    id: 'todo' as const,
    name: 'To Do',
    nameAr: 'للتنفيذ',
    color: 'bg-slate-500',
    headerBg: 'bg-slate-50 dark:bg-slate-900/50',
    borderColor: 'border-slate-200 dark:border-slate-700',
  },
  {
    id: 'in-progress' as const,
    name: 'In Progress',
    nameAr: 'قيد التنفيذ',
    color: 'bg-[#038387]',
    headerBg: 'bg-[#038387]/5 dark:bg-[#038387]/10',
    borderColor: 'border-[#038387]/20',
  },
  {
    id: 'completed' as const,
    name: 'Completed',
    nameAr: 'مكتمل',
    color: 'bg-emerald-500',
    headerBg: 'bg-emerald-50 dark:bg-emerald-900/50',
    borderColor: 'border-emerald-200 dark:border-emerald-700',
  },
  {
    id: 'overdue' as const,
    name: 'Overdue',
    nameAr: 'متأخر',
    color: 'bg-rose-500',
    headerBg: 'bg-rose-50 dark:bg-rose-900/50',
    borderColor: 'border-rose-200 dark:border-rose-700',
  },
]

const kanbanTasks = [
  // To Do (4)
  { id: 't1', column: 'todo' as const, patient: 'Ahmed Al-Rashid', patientId: 'P002', task: 'Change wound dressing', taskAr: 'تغيير ضمادة الجرح', priority: 'medium', assignedTo: 'Nurse Lisa Park', time: '10:30', category: 'wound-care' },
  { id: 't2', column: 'todo' as const, patient: 'Fatima Khalid', patientId: 'P010', task: 'Fetal heart rate monitoring', taskAr: 'مراقبة معدل ضربات قلب الجنين', priority: 'high', assignedTo: 'Nurse Amy Chen', time: '11:00', category: 'monitoring' },
  { id: 't3', column: 'todo' as const, patient: 'David Chen', patientId: 'P012', task: 'Respiratory assessment', taskAr: 'تقييم الجهاز التنفسي', priority: 'medium', assignedTo: 'Nurse Rachel Kim', time: '11:30', category: 'assessment' },
  { id: 't4', column: 'todo' as const, patient: 'Noor Al-Sayed', patientId: 'P015', task: 'Pain management evaluation', taskAr: 'تقييم إدارة الألم', priority: 'low', assignedTo: 'Nurse Lisa Park', time: '12:00', category: 'assessment' },
  // In Progress (3)
  { id: 't5', column: 'in-progress' as const, patient: 'James Wilson', patientId: 'P004', task: 'Monitor cardiac rhythm', taskAr: 'مراقبة إيقاع القلب', priority: 'high', assignedTo: 'Nurse Rachel Kim', time: '09:00', category: 'monitoring' },
  { id: 't6', column: 'in-progress' as const, patient: 'Mohammed Al-Farsi', patientId: 'P008', task: 'Insulin administration & glucose check', taskAr: 'إعطاء الأنسولين وقياس الجلوكوز', priority: 'high', assignedTo: 'Nurse Amy Chen', time: '09:30', category: 'medication' },
  { id: 't7', column: 'in-progress' as const, patient: 'James Wilson', patientId: 'P004', task: 'IV fluid adjustment', taskAr: 'تعديل السوائل الوريدية', priority: 'medium', assignedTo: 'Nurse Rachel Kim', time: '10:00', category: 'iv-therapy' },
  // Completed (3)
  { id: 't8', column: 'completed' as const, patient: 'Sarah Johnson', patientId: 'P001', task: 'Morning vitals check', taskAr: 'فحص العلامات الحيوية الصباحي', priority: 'medium', assignedTo: 'Nurse Amy Chen', time: '07:30', category: 'vitals' },
  { id: 't9', column: 'completed' as const, patient: 'Robert Martinez', patientId: 'P018', task: 'Blood pressure monitoring', taskAr: 'مراقبة ضغط الدم', priority: 'medium', assignedTo: 'Nurse Lisa Park', time: '08:00', category: 'vitals' },
  { id: 't10', column: 'completed' as const, patient: 'Sarah Johnson', patientId: 'P001', task: 'Post-op dressing inspection', taskAr: 'فحص ضمادة ما بعد الجراحة', priority: 'low', assignedTo: 'Nurse Amy Chen', time: '08:30', category: 'wound-care' },
  // Overdue (2)
  { id: 't11', column: 'overdue' as const, patient: 'James Wilson', patientId: 'P004', task: 'Replace IV catheter', taskAr: 'استبدال القسطرة الوريدية', priority: 'high', assignedTo: 'Nurse Rachel Kim', time: '07:00', category: 'iv-therapy' },
  { id: 't12', column: 'overdue' as const, patient: 'Noor Al-Sayed', patientId: 'P015', task: 'Mobility assistance session', taskAr: 'جلسة المساعدة على الحركة', priority: 'low', assignedTo: 'Nurse Lisa Park', time: '06:30', category: 'therapy' },
]

const shiftData = [
  {
    name: 'Morning', nameAr: 'الصباحية', icon: Sun, time: '07:00 - 15:00',
    nurses: 6, color: 'bg-amber-500/10 text-amber-600', borderColor: 'border-amber-500/30',
    active: true,
    nurseAvatars: ['RK', 'AC', 'LP', 'SM', 'JD', 'MH'],
    handoverNote: 'Night shift reports patient P004 (James Wilson) experienced 2 episodes of chest discomfort. IV fluids increased to 100ml/hr. Next vitals due at 09:00.',
    handoverNoteAr: 'وردية الليل تبلغ أن المريض P004 (جيمس ويلسون) عانى من نوبتين من عدم الراحة في الصدر. تم زيادة السوائل الوريدية إلى 100 مل/ساعة. العلامات الحيوية التالية في الساعة 09:00.',
  },
  {
    name: 'Evening', nameAr: 'المسائية', icon: Clock, time: '15:00 - 23:00',
    nurses: 4, color: 'bg-violet-500/10 text-violet-600', borderColor: 'border-violet-500/30',
    active: false,
    nurseAvatars: ['TN', 'AB', 'RK', 'MH'],
    handoverNote: 'Day shift to provide: wound care status for P002, fetal monitoring results for P010, and insulin log for P008.',
    handoverNoteAr: 'ستقدم الوردية النهارية: حالة رعاية الجروح لـ P002، نتائج مراقبة الجنين لـ P010، وسجل الأنسولين لـ P008.',
  },
  {
    name: 'Night', nameAr: 'الليلية', icon: Moon, time: '23:00 - 07:00',
    nurses: 3, color: 'bg-indigo-500/10 text-indigo-600', borderColor: 'border-indigo-500/30',
    active: false,
    nurseAvatars: ['LP', 'SM', 'JD'],
    handoverNote: 'Overnight: Monitor P004 closely. P008 requires 02:00 glucose check. P010 fetal monitoring every 4 hours.',
    handoverNoteAr: 'ليلًا: راقبوا P004 عن كثب. P008 يتطلب فحص جلوكوز الساعة 02:00. مراقبة الجنين لـ P010 كل 4 ساعات.',
  },
]

const medicationSchedule = [
  {
    id: 'm1', patient: 'Sarah Johnson', patientId: 'P001',
    medication: 'Metformin', dose: '500mg', route: 'Oral',
    allergy: null,
    timeSlots: [
      { time: '08:00', status: 'given' },
      { time: '09:00', status: 'scheduled' },
      { time: '10:00', status: 'scheduled' },
      { time: '12:00', status: 'scheduled' },
      { time: '14:00', status: 'scheduled' },
    ],
  },
  {
    id: 'm2', patient: 'James Wilson', patientId: 'P004',
    medication: 'Furosemide', dose: '40mg', route: 'IV',
    allergy: null,
    timeSlots: [
      { time: '08:00', status: 'given' },
      { time: '09:00', status: 'pending' },
      { time: '10:00', status: 'scheduled' },
      { time: '12:00', status: 'scheduled' },
      { time: '14:00', status: 'scheduled' },
    ],
  },
  {
    id: 'm3', patient: 'Ahmed Al-Rashid', patientId: 'P002',
    medication: 'Ibuprofen', dose: '400mg', route: 'Oral',
    allergy: 'NSAID Sensitivity',
    timeSlots: [
      { time: '08:00', status: 'missed' },
      { time: '09:00', status: 'given' },
      { time: '10:00', status: 'scheduled' },
      { time: '12:00', status: 'scheduled' },
      { time: '14:00', status: 'scheduled' },
    ],
  },
  {
    id: 'm4', patient: 'Mohammed Al-Farsi', patientId: 'P008',
    medication: 'Insulin Glargine', dose: '20U', route: 'SubQ',
    allergy: null,
    timeSlots: [
      { time: '08:00', status: 'given' },
      { time: '09:00', status: 'given' },
      { time: '10:00', status: 'pending' },
      { time: '12:00', status: 'scheduled' },
      { time: '14:00', status: 'scheduled' },
    ],
  },
  {
    id: 'm5', patient: 'Robert Martinez', patientId: 'P018',
    medication: 'Lisinopril', dose: '10mg', route: 'Oral',
    allergy: 'ACE Inhibitor Allergy',
    timeSlots: [
      { time: '08:00', status: 'given' },
      { time: '09:00', status: 'pending' },
      { time: '10:00', status: 'scheduled' },
      { time: '12:00', status: 'scheduled' },
      { time: '14:00', status: 'scheduled' },
    ],
  },
]

const criticalAlerts = [
  {
    id: 'a1', patient: 'James Wilson', patientId: 'P004', room: '203-B',
    vitals: { bp: '145/92 mmHg', hr: '98 bpm', temp: '38.2°C', spo2: '94%', rr: '22/min' },
    lastReading: '32 min ago',
    alertType: 'critical',
    message: 'Blood pressure elevated, SpO2 dropping. Requires immediate physician review.',
    messageAr: 'ضغط الدم مرتفع، تشبع الأكسجين ينخفض. يتطلب مراجعة طبيب فورية.',
  },
]

const vitalsData = [
  { id: 1, patient: 'James Wilson', patientId: 'P004', bp: '145/92', hr: 98, temp: 38.2, spo2: 94, rr: 22, time: '07:30', status: 'critical' },
  { id: 2, patient: 'Sarah Johnson', patientId: 'P001', bp: '128/82', hr: 76, temp: 36.8, spo2: 98, rr: 16, time: '08:00', status: 'normal' },
  { id: 3, patient: 'Ahmed Al-Rashid', patientId: 'P002', bp: '135/88', hr: 72, temp: 37.1, spo2: 97, rr: 18, time: '08:15', status: 'warning' },
  { id: 4, patient: 'Mohammed Al-Farsi', patientId: 'P008', bp: '140/90', hr: 80, temp: 36.9, spo2: 96, rr: 17, time: '09:00', status: 'warning' },
  { id: 5, patient: 'Fatima Khalid', patientId: 'P010', bp: '118/76', hr: 82, temp: 36.7, spo2: 99, rr: 15, time: '08:45', status: 'normal' },
]

// =============================================
// HELPER FUNCTIONS
// =============================================

function getVitalStatusColor(status: string) {
  switch (status) {
    case 'critical': return 'bg-rose-500 text-rose-50'
    case 'warning': return 'bg-amber-500 text-amber-50'
    case 'normal': return 'bg-emerald-500 text-emerald-50'
    default: return 'bg-gray-400 text-gray-50'
  }
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case 'high': return 'text-rose-600 bg-rose-500/10'
    case 'medium': return 'text-amber-600 bg-amber-500/10'
    case 'low': return 'text-blue-600 bg-blue-500/10'
    case 'urgent': return 'text-rose-600 bg-rose-500/10'
    case 'routine': return 'text-emerald-600 bg-emerald-500/10'
    default: return 'text-gray-600 bg-gray-100'
  }
}

function getPriorityBorderColor(priority: string) {
  switch (priority) {
    case 'high': return 'border-l-rose-500'
    case 'medium': return 'border-l-amber-500'
    case 'low': return 'border-l-blue-500'
    default: return 'border-l-gray-300'
  }
}

function getTaskStatusColor(status: string) {
  switch (status) {
    case 'completed': return 'bg-emerald-500/10 text-emerald-600'
    case 'in-progress': return 'bg-blue-500/10 text-blue-600'
    case 'pending': return 'bg-amber-500/10 text-amber-600'
    case 'scheduled': return 'bg-violet-500/10 text-violet-600'
    default: return 'bg-gray-100 text-gray-600'
  }
}

function getMarStatusIcon(status: string) {
  switch (status) {
    case 'given': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />
    case 'pending': return <Timer className="w-4 h-4 text-amber-500" />
    case 'missed': return <XCircle className="w-4 h-4 text-rose-500" />
    case 'scheduled': return <Circle className="w-4 h-4 text-muted-foreground/40" />
    default: return <Circle className="w-4 h-4 text-muted-foreground/40" />
  }
}

function getMarStatusLabel(status: string, isAr: boolean) {
  const labels: Record<string, string> = {
    given: isAr ? 'تم' : 'Given',
    pending: isAr ? 'معلق' : 'Pending',
    missed: isAr ? 'فوت' : 'Missed',
    scheduled: isAr ? 'مجدول' : 'Scheduled',
  }
  return labels[status] || status
}

function getMarStatusBg(status: string) {
  switch (status) {
    case 'given': return 'bg-emerald-50 dark:bg-emerald-900/20'
    case 'pending': return 'bg-amber-50 dark:bg-amber-900/20'
    case 'missed': return 'bg-rose-50 dark:bg-rose-900/20'
    default: return ''
  }
}

function getPatientStatusColor(status: string) {
  switch (status) {
    case 'critical': return 'bg-rose-500'
    case 'warning': return 'bg-amber-500'
    default: return 'bg-emerald-500'
  }
}

function getCategoryIcon(category: string) {
  switch (category) {
    case 'wound-care': return <FileText className="w-3 h-3" />
    case 'monitoring': return <HeartPulse className="w-3 h-3" />
    case 'assessment': return <ClipboardList className="w-3 h-3" />
    case 'medication': return <Pill className="w-3 h-3" />
    case 'iv-therapy': return <Syringe className="w-3 h-3" />
    case 'vitals': return <Thermometer className="w-3 h-3" />
    case 'therapy': return <Activity className="w-3 h-3" />
    default: return <ClipboardList className="w-3 h-3" />
  }
}

// =============================================
// SUB-COMPONENTS
// =============================================

function CriticalAlertPanel({ isAr }: { isAr: boolean }) {
  if (criticalAlerts.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {criticalAlerts.map((alert) => (
        <div
          key={alert.id}
          className="relative rounded-xl border-2 border-rose-300 dark:border-rose-500/50 bg-gradient-to-r from-rose-50 to-orange-50 dark:from-rose-900/20 dark:to-orange-900/10 overflow-hidden"
          style={{ animation: 'pulse-ring 2s ease-in-out infinite' }}
        >
          {/* Pulsing red accent border overlay */}
          <div className="absolute inset-0 rounded-xl border-2 border-rose-400/50 dark:border-rose-500/30 pointer-events-none"
            style={{ animation: 'badge-pulse-border 2s ease-in-out infinite' }}
          />

          <div className="relative p-4 md:p-5">
            <div className="flex items-start gap-4">
              {/* Alert icon */}
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <Badge className="bg-rose-500 text-white text-xs font-bold badge-critical">
                    <AlertTriangle className="w-3 h-3 me-1" />
                    {isAr ? 'حرج' : 'CRITICAL'}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{alert.lastReading}</span>
                </div>

                <p className="text-base font-bold text-rose-800 dark:text-rose-300">
                  {alert.patient} — {isAr ? 'غرفة' : 'Room'} {alert.room}
                </p>
                <p className="text-sm text-rose-700/80 dark:text-rose-300/70 mt-1">
                  {isAr ? alert.messageAr : alert.message}
                </p>

                {/* Vitals summary row */}
                <div className="flex flex-wrap gap-3 mt-3">
                  {Object.entries(alert.vitals).map(([key, value]) => (
                    <div key={key} className="px-2.5 py-1 rounded-lg bg-white/70 dark:bg-black/20 border border-rose-200/50 dark:border-rose-500/20">
                      <span className="text-[10px] font-semibold uppercase text-muted-foreground">{key}</span>
                      <span className="text-xs font-bold text-rose-700 dark:text-rose-300 ms-1">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 flex-shrink-0">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="sm" className="bg-rose-500 hover:bg-rose-600 text-white gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      {isAr ? 'تصعيد' : 'Escalate'}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{isAr ? 'اتصل بالطبيب فورًا' : 'Contact physician immediately'}</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="sm" variant="outline" className="gap-1.5 border-rose-300 text-rose-600 hover:bg-rose-50">
                      <Eye className="w-3.5 h-3.5" />
                      {isAr ? 'عرض التفاصيل' : 'View Details'}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{isAr ? 'عرض سجل المريض الكامل' : 'View full patient record'}</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        </div>
      ))}
    </motion.div>
  )
}

function PatientAssignmentCards({ isAr }: { isAr: boolean }) {
  const { data: apiAdmissions = [] } = useAdmissions({ status: 'admitted' })

  const patientsList = apiAdmissions.length > 0
    ? apiAdmissions.map(a => ({
        id: a.uuid,
        name: a.patient_name || 'Patient',
        initials: (a.patient_name || 'P').split(' ').map(n => n[0]).join('').slice(0, 2),
        room: a.active_bed_assignment?.bed?.room_name || 'Room',
        bed: a.active_bed_assignment?.bed?.code || 'Bed',
        doctor: a.doctor_name || 'Attending Doctor',
        status: 'stable',
        condition: a.reason || 'Admitted patient',
      }))
    : assignedPatients

  return (
    <Card className="medical-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-[#038387]" />
            <CardTitle className="text-base font-semibold">{isAr ? 'المرضى المسندون' : 'Assigned Patients'}</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">
            {patientsList.length} {isAr ? 'مريض' : 'patients'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="w-full">
          <div className="flex gap-3 p-4 pb-3 min-w-max">
            {patientsList.map((patient, idx) => (
              <motion.div
                key={patient.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
              >
                <div className="w-[220px] rounded-xl border bg-card hover:shadow-md transition-all duration-200 hover:border-[#038387]/20 cursor-pointer group relative">
                  {/* Patient header */}
                  <div className="p-3 pb-2">
                    <div className="flex items-start gap-2.5">
                      {/* Avatar with status dot */}
                      <div className="relative flex-shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white ${patient.status === 'critical' ? 'bg-rose-500' : patient.status === 'warning' ? 'bg-amber-500' : 'bg-[#038387]'}`}>
                          {patient.initials}
                        </div>
                        <div className={`absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card ${getPatientStatusColor(patient.status)}`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate group-hover:text-[#038387] transition-colors">{patient.name}</p>
                        <p className="text-[11px] text-muted-foreground">{isAr ? 'غرفة' : 'Rm'} {patient.room}-{patient.bed}</p>
                        <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                          <StethoscopeIcon className="w-2.5 h-2.5 inline me-0.5" />
                          {patient.doctor}
                        </p>
                      </div>
                    </div>

                    {/* Status & Condition */}
                    <div className="flex items-center gap-1.5 mt-2">
                      <Badge
                        variant="secondary"
                        className={`text-[10px] px-1.5 py-0 font-medium ${
                          patient.status === 'critical' ? 'bg-rose-500/10 text-rose-600' :
                          patient.status === 'warning' ? 'bg-amber-500/10 text-amber-600' :
                          'bg-emerald-500/10 text-emerald-600'
                        }`}
                      >
                        {isAr ? (patient.status === 'critical' ? 'حرج' : patient.status === 'warning' ? 'تحذير' : 'مستقر') : patient.status}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground truncate">{isAr ? '' : patient.condition}</span>
                    </div>
                  </div>

                  <Separator className="opacity-50" />

                  {/* Quick Actions */}
                  <div className="p-2.5 pt-2">
                    <div className="grid grid-cols-4 gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-full p-0 flex flex-col items-center gap-0.5 hover:bg-[#038387]/5">
                            <Thermometer className="w-3 h-3 text-[#038387]" />
                            <span className="text-[8px] text-muted-foreground leading-none">{isAr ? 'قياسات' : 'Vitals'}</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{isAr ? 'تسجيل العلامات الحيوية' : 'Record vitals'}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-full p-0 flex flex-col items-center gap-0.5 hover:bg-violet-500/5">
                            <Pill className="w-3 h-3 text-violet-600" />
                            <span className="text-[8px] text-muted-foreground leading-none">{isAr ? 'دواء' : 'Med'}</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{isAr ? 'إعطاء الدواء' : 'Administer medication'}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-full p-0 flex flex-col items-center gap-0.5 hover:bg-amber-500/5">
                            <FileText className="w-3 h-3 text-amber-600" />
                            <span className="text-[8px] text-muted-foreground leading-none">{isAr ? 'ملاحظة' : 'Note'}</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{isAr ? 'إضافة ملاحظة تمريضية' : 'Add nursing note'}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-full p-0 flex flex-col items-center gap-0.5 hover:bg-emerald-500/5">
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <span className="text-[8px] text-muted-foreground leading-none">{isAr ? 'اتصال' : 'Call'}</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{isAr ? 'اتصل بالطبيب' : 'Call doctor'}</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function KanbanBoard({ isAr }: { isAr: boolean }) {
  return (
    <Card className="medical-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#038387]" />
            <CardTitle className="text-base font-semibold">{isAr ? 'لوحة مهام الرعاية' : 'Care Task Board'}</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">{kanbanTasks.length} {isAr ? 'مهمة' : 'tasks'}</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0 pb-4">
        <ScrollArea className="w-full">
          <div className="flex gap-4 p-4 pt-2 min-w-max">
            {kanbanColumns.map((col, colIdx) => {
              const colTasks = kanbanTasks.filter(t => t.column === col.id)
              return (
                <motion.div
                  key={col.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: colIdx * 0.08 }}
                  className="w-[240px] flex-shrink-0"
                >
                  {/* Column Header */}
                  <div className={`flex items-center justify-between px-3 py-2 rounded-t-lg ${col.headerBg} border ${col.borderColor} border-b-0`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                      <span className="text-sm font-semibold">{isAr ? col.nameAr : col.name}</span>
                    </div>
                    <span className="text-xs font-bold text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Column Body */}
                  <div className={`min-h-[280px] p-2 space-y-2 rounded-b-lg border ${col.borderColor} border-t-0 bg-muted/30`}>
                    {colTasks.map((task, taskIdx) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: colIdx * 0.08 + taskIdx * 0.04 }}
                        className={`rounded-lg border bg-card p-2.5 cursor-pointer hover:shadow-sm transition-all duration-200 border-l-[3px] ${getPriorityBorderColor(task.priority)}`}
                      >
                        {/* Category icon & priority */}
                        <div className="flex items-center justify-between mb-1.5">
                          <div className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${getPriorityColor(task.priority)}`}>
                            {isAr ? (task.priority === 'high' ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض') : task.priority}
                          </div>
                          <div className="text-muted-foreground">{getCategoryIcon(task.category)}</div>
                        </div>

                        {/* Task description */}
                        <p className="text-xs font-medium leading-snug mb-1.5">
                          {isAr ? task.taskAr : task.task}
                        </p>

                        {/* Patient & nurse */}
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground truncate">{task.patient}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <UserCheck className="w-2.5 h-2.5" />
                              {task.assignedTo.split(' ').pop()}
                            </span>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5" />
                              {task.time}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function ShiftTimeline({ isAr }: { isAr: boolean }) {
  const currentHour = new Date().getHours()
  const currentTimePercent = Math.min(((currentHour - 7) / 16) * 100, 100)

  return (
    <Card className="medical-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#038387]" />
            <CardTitle className="text-base font-semibold">{isAr ? 'جدول الورديات' : 'Shift Timeline'}</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">
            <Sun className="w-3 h-3 me-1 text-amber-500" />
            {isAr ? 'وردية الصباح نشطة' : 'Morning shift active'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        {/* Timeline bar */}
        <div className="relative mb-6">
          {/* Time markers */}
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
            <span>07:00</span>
            <span>11:00</span>
            <span>15:00</span>
            <span>19:00</span>
            <span>23:00</span>
          </div>

          {/* Progress bar with shift segments */}
          <div className="relative h-3 rounded-full bg-muted overflow-hidden">
            {/* Morning shift segment */}
            <div className="absolute inset-y-0 left-0 w-[50%] bg-gradient-to-r from-amber-400 to-amber-300 rounded-l-full" style={{ opacity: 0.6 }} />
            {/* Evening shift segment */}
            <div className="absolute inset-y-0 left-[50%] w-[25%] bg-gradient-to-r from-violet-400 to-violet-300" style={{ opacity: 0.6 }} />
            {/* Night shift segment */}
            <div className="absolute inset-y-0 right-0 w-[25%] bg-gradient-to-r from-indigo-400 to-indigo-300 rounded-r-full" style={{ opacity: 0.6 }} />

            {/* Current time indicator */}
            {currentTimePercent >= 0 && currentTimePercent <= 100 && (
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10"
                style={{ left: `${currentTimePercent}%` }}
              >
                <div className="absolute -top-1 -translate-x-1/2 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-card" />
                <span className="absolute -top-6 -translate-x-1/2 text-[9px] font-bold text-rose-500 whitespace-nowrap bg-card px-1 rounded shadow-sm">
                  {String(currentHour).padStart(2, '0')}:00
                </span>
              </motion.div>
            )}
          </div>

          {/* Shift labels below bar */}
          <div className="flex mt-2">
            <div className="w-[50%] text-center">
              <span className="text-[10px] text-amber-600 font-medium">{isAr ? 'الصباحية' : 'Morning'}</span>
            </div>
            <div className="w-[25%] text-center">
              <span className="text-[10px] text-violet-600 font-medium">{isAr ? 'المسائية' : 'Evening'}</span>
            </div>
            <div className="w-[25%] text-center">
              <span className="text-[10px] text-indigo-600 font-medium">{isAr ? 'الليلية' : 'Night'}</span>
            </div>
          </div>
        </div>

        {/* Shift Cards */}
        <div className="space-y-3">
          {shiftData.map((shift, idx) => {
            const Icon = shift.icon
            return (
              <motion.div
                key={shift.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <div className={`rounded-lg border p-3 ${shift.active ? `border-[#038387]/30 bg-[#038387]/5 dark:bg-[#038387]/10` : 'bg-card'} ${shift.borderColor}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg ${shift.color} flex items-center justify-center`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{isAr ? shift.nameAr : shift.name}</p>
                        <p className="text-[10px] text-muted-foreground">{shift.time}</p>
                      </div>
                    </div>
                    {shift.active && (
                      <Badge className="bg-[#038387] text-white text-[10px] px-2 py-0.5">
                        {isAr ? 'نشط' : 'Active'}
                      </Badge>
                    )}
                  </div>

                  {/* Nurse avatars row */}
                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-2">
                      {shift.nurseAvatars.slice(0, 4).map((initials, i) => (
                        <div key={i} className="w-6 h-6 rounded-full bg-[#038387]/80 text-white text-[8px] font-bold flex items-center justify-center border-2 border-card">
                          {initials}
                        </div>
                      ))}
                      {shift.nurseAvatars.length > 4 && (
                        <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground text-[8px] font-bold flex items-center justify-center border-2 border-card">
                          +{shift.nurseAvatars.length - 4}
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-muted-foreground ms-1">
                      {shift.nurses} {isAr ? 'ممرض(ة)' : 'nurse(s)'}
                    </span>
                  </div>

                  {/* Handover note */}
                  {shift.active && (
                    <div className="mt-2.5 p-2 rounded-md bg-amber-50 dark:bg-amber-900/10 border border-amber-200/50 dark:border-amber-500/20">
                      <div className="flex items-start gap-1.5">
                        <Handshake className="w-3 h-3 text-amber-600 mt-0.5 flex-shrink-0" />
                        <p className="text-[10px] text-amber-800 dark:text-amber-300 leading-relaxed">
                          <span className="font-semibold">{isAr ? 'ملاحظات التسليم:' : 'Handover:'}</span>{' '}
                          {isAr ? shift.handoverNoteAr : shift.handoverNote}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function MedicationAdministrationRecord({ isAr }: { isAr: boolean }) {
  const timeSlots = ['08:00', '09:00', '10:00', '12:00', '14:00']

  return (
    <Card className="medical-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-[#038387]" />
            <CardTitle className="text-base font-semibold">{isAr ? 'سجل إعطاء الأدوية (MAR)' : 'Medication Administration Record'}</CardTitle>
          </div>
          <div className="flex items-center gap-3">
            {/* Legend */}
            <div className="hidden sm:flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> {isAr ? 'تم' : 'Given'}</span>
              <span className="flex items-center gap-0.5"><Timer className="w-3 h-3 text-amber-500" /> {isAr ? 'معلق' : 'Pending'}</span>
              <span className="flex items-center gap-0.5"><XCircle className="w-3 h-3 text-rose-500" /> {isAr ? 'فوت' : 'Missed'}</span>
              <span className="flex items-center gap-0.5"><Circle className="w-3 h-3 text-muted-foreground/40" /> {isAr ? 'مجدول' : 'Scheduled'}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="w-full">
          <div className="min-w-max">
            {/* Table Header */}
            <div className="flex items-center border-b bg-muted/50 px-4 py-2.5">
              <div className="w-[200px] flex-shrink-0">
                <span className="text-xs font-semibold text-muted-foreground">{isAr ? 'المريض / الدواء' : 'Patient / Medication'}</span>
              </div>
              <div className="flex-1 grid grid-cols-5 divide-x">
                {timeSlots.map((slot) => (
                  <div key={slot} className="text-center px-2">
                    <span className="text-xs font-semibold text-muted-foreground">{slot}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Table Rows */}
            {medicationSchedule.map((med) => (
              <div
                key={med.id}
                className={`flex items-center border-b px-4 py-2.5 hover:bg-muted/20 transition-colors ${med.allergy ? 'bg-rose-50/50 dark:bg-rose-900/10' : ''}`}
              >
                {/* Patient & medication info */}
                <div className="w-[200px] flex-shrink-0">
                  <p className="text-sm font-medium truncate">{med.patient}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-[11px] text-muted-foreground truncate">{med.medication}</p>
                    <Badge variant="secondary" className="text-[9px] px-1 py-0 flex-shrink-0">
                      {med.dose} · {med.route}
                    </Badge>
                  </div>
                  {med.allergy && (
                    <div className="flex items-center gap-0.5 mt-1">
                      <AlertTriangle className="w-2.5 h-2.5 text-rose-500" />
                      <span className="text-[9px] font-semibold text-rose-600 dark:text-rose-400">{med.allergy}</span>
                    </div>
                  )}
                </div>

                {/* Time slot statuses */}
                <div className="flex-1 grid grid-cols-5 divide-x">
                  {med.timeSlots.map((slot) => (
                    <Tooltip key={slot.time}>
                      <TooltipTrigger asChild>
                        <div className={`flex flex-col items-center justify-center py-1 cursor-pointer hover:bg-muted/30 rounded transition-colors ${getMarStatusBg(slot.status)}`}>
                          {getMarStatusIcon(slot.status)}
                          <span className={`text-[8px] mt-0.5 font-medium ${
                            slot.status === 'given' ? 'text-emerald-600' :
                            slot.status === 'pending' ? 'text-amber-600' :
                            slot.status === 'missed' ? 'text-rose-600' :
                            'text-muted-foreground/50'
                          }`}>
                            {getMarStatusLabel(slot.status, isAr)}
                          </span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        {med.patient} — {med.medication} {med.dose} {med.route}
                        <br />{slot.time}: {getMarStatusLabel(slot.status, isAr)}
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function VitalsTrackingPanel({ isAr }: { isAr: boolean }) {
  return (
    <Card className="medical-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-[#038387]" />
            <CardTitle className="text-base font-semibold">{isAr ? 'متابعة العلامات الحيوية' : 'Vitals Tracking'}</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">{vitalsData.length} {isAr ? 'قراءات' : 'readings'}</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[420px]">
          <div className="divide-y">
            {vitalsData.map((vital) => (
              <div key={vital.id} className="px-4 py-3 hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${vital.status === 'critical' ? 'bg-rose-500' : vital.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                    <p className="text-sm font-medium">{vital.patient}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">{vital.time}</span>
                    <Badge className={`text-[10px] px-2 py-0.5 ${getVitalStatusColor(vital.status)}`}>
                      {isAr ? (vital.status === 'critical' ? 'حرج' : vital.status === 'warning' ? 'تحذير' : 'طبيعي') : vital.status}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  <div className="text-center p-1.5 rounded-md bg-muted/50">
                    <Activity className="w-3 h-3 text-rose-500 mx-auto mb-0.5" />
                    <p className="text-xs font-semibold">{vital.bp}</p>
                    <p className="text-[9px] text-muted-foreground">{isAr ? 'ضغط الدم' : 'BP'}</p>
                  </div>
                  <div className="text-center p-1.5 rounded-md bg-muted/50">
                    <HeartPulse className="w-3 h-3 text-rose-500 mx-auto mb-0.5" />
                    <p className="text-xs font-semibold">{vital.hr}</p>
                    <p className="text-[9px] text-muted-foreground">{isAr ? 'النبض' : 'HR'}</p>
                  </div>
                  <div className="text-center p-1.5 rounded-md bg-muted/50">
                    <Thermometer className="w-3 h-3 text-amber-500 mx-auto mb-0.5" />
                    <p className="text-xs font-semibold">{vital.temp}°</p>
                    <p className="text-[9px] text-muted-foreground">{isAr ? 'الحرارة' : 'Temp'}</p>
                  </div>
                  <div className="text-center p-1.5 rounded-md bg-muted/50">
                    <Flame className="w-3 h-3 text-blue-500 mx-auto mb-0.5" />
                    <p className="text-xs font-semibold">{vital.spo2}%</p>
                    <p className="text-[9px] text-muted-foreground">SpO2</p>
                  </div>
                  <div className="text-center p-1.5 rounded-md bg-muted/50">
                    <Activity className="w-3 h-3 text-violet-500 mx-auto mb-0.5" />
                    <p className="text-xs font-semibold">{vital.rr}</p>
                    <p className="text-[9px] text-muted-foreground">{isAr ? 'التنفس' : 'RR'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

// =============================================
// MAIN COMPONENT
// =============================================

export function NursingPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'

  // KPI calculations
  const pendingMeds = medicationSchedule.reduce((acc, m) => acc + m.timeSlots.filter(s => s.status === 'pending').length, 0)
  const completedMeds = medicationSchedule.reduce((acc, m) => acc + m.timeSlots.filter(s => s.status === 'given').length, 0)
  const overdueTasks = kanbanTasks.filter(t => t.column === 'overdue').length
  const completedTasks = kanbanTasks.filter(t => t.column === 'completed').length
  const inProgressTasks = kanbanTasks.filter(t => t.column === 'in-progress').length
  const criticalPatients = assignedPatients.filter(p => p.status === 'critical').length
  const warningPatients = assignedPatients.filter(p => p.status === 'warning').length

  const kpiCards = [
    { label: isAr ? 'الأدوية المعلقة' : 'Pending Meds', value: pendingMeds, icon: Pill, color: 'text-amber-600', bg: 'bg-amber-500/10', sub: isAr ? `${completedMeds} تم إعطاؤها` : `${completedMeds} given today` },
    { label: isAr ? 'مهام الرعاية النشطة' : 'Active Care Tasks', value: kanbanTasks.length, icon: ClipboardList, color: 'text-[#038387]', bg: 'bg-[#038387]/10', sub: isAr ? `${completedTasks} مكتملة، ${inProgressTasks} جارية` : `${completedTasks} done, ${inProgressTasks} in progress` },
    { label: isAr ? 'مرضى حرجين' : 'Critical Patients', value: criticalPatients, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-500/10', sub: isAr ? `${warningPatients} تحت المراقبة` : `${warningPatients} under observation` },
    { label: isAr ? 'الممرضون النشطون' : 'Active Nurses', value: 6, icon: UserRound, color: 'text-violet-600', bg: 'bg-violet-500/10', sub: isAr ? 'الوردية الصباحية' : 'morning shift' },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'محطة التمريض' : 'Nursing Station'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'إدارة المرضى والمهام التمريضية في الوقت الفعلي' : 'Real-time patient care management and task coordination'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-xs">
            <HeartPulse className="w-3 h-3 text-[#038387]" />
            {isAr ? 'الوردية الصباحية نشطة' : 'Morning shift active'}
          </Badge>
          <Badge variant="secondary" className="gap-1.5 px-3 py-1.5 text-xs">
            <Clock className="w-3 h-3" />
            {new Date().toLocaleTimeString(isAr ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
          </Badge>
        </div>
      </motion.div>

      {/* Critical Patient Alert Panel */}
      <motion.div variants={itemVariants}>
        <CriticalAlertPanel isAr={isAr} />
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              variants={itemVariants}
              transition={{ delay: index * 0.04 }}
            >
              <Card className="medical-card cursor-pointer hover:border-primary/20">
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

      {/* Patient Assignment Cards */}
      <motion.div variants={itemVariants}>
        <PatientAssignmentCards isAr={isAr} />
      </motion.div>

      {/* Kanban Task Board */}
      <motion.div variants={itemVariants}>
        <KanbanBoard isAr={isAr} />
      </motion.div>

      {/* Two-column: Shift Timeline + MAR */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Shift Timeline */}
        <motion.div variants={itemVariants}>
          <ShiftTimeline isAr={isAr} />
        </motion.div>

        {/* Medication Administration Record */}
        <motion.div variants={itemVariants}>
          <MedicationAdministrationRecord isAr={isAr} />
        </motion.div>
      </div>

      {/* Vitals Tracking */}
      <motion.div variants={itemVariants}>
        <VitalsTrackingPanel isAr={isAr} />
      </motion.div>
    </motion.div>
  )
}
