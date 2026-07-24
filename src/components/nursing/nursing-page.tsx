'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import {
  HeartPulse, Clock, Pill, Thermometer, Activity, Stethoscope, AlertCircle,
  CheckCircle2, Timer, ClipboardList, UserRound, Flame, Sun, Moon
} from 'lucide-react'
import { mockPatients, mockPrescriptions } from '@/lib/mock-data'
import { motion } from 'framer-motion'
import { useState } from 'react'

const shiftData = [
  {
    name: 'Morning', nameAr: 'الصباحية', icon: Sun, time: '07:00 - 15:00',
    nurses: 6, color: 'bg-amber-500/10 text-amber-600', borderColor: 'border-amber-500/30',
    active: true,
  },
  {
    name: 'Evening', nameAr: 'المسائية', icon: Clock, time: '15:00 - 23:00',
    nurses: 4, color: 'bg-violet-500/10 text-violet-600', borderColor: 'border-violet-500/30',
    active: false,
  },
  {
    name: 'Night', nameAr: 'الليلية', icon: Moon, time: '23:00 - 07:00',
    nurses: 3, color: 'bg-indigo-500/10 text-indigo-600', borderColor: 'border-indigo-500/30',
    active: false,
  },
]

const medicationSchedule = [
  { id: 1, patient: 'Sarah Johnson', patientId: 'P001', medication: 'Metformin 500mg', dose: '500mg', time: '08:00', status: 'completed', route: 'Oral', priority: 'routine' },
  { id: 2, patient: 'James Wilson', patientId: 'P004', medication: 'Furosemide 40mg', dose: '40mg', time: '08:00', status: 'pending', route: 'Oral', priority: 'urgent' },
  { id: 3, patient: 'Ahmed Al-Rashid', patientId: 'P002', medication: 'Ibuprofen 400mg', dose: '400mg', time: '09:00', status: 'pending', route: 'Oral', priority: 'routine' },
  { id: 4, patient: 'Sarah Johnson', patientId: 'P001', medication: 'Lisinopril 10mg', dose: '10mg', time: '09:30', status: 'pending', route: 'Oral', priority: 'routine' },
  { id: 5, patient: 'James Wilson', patientId: 'P004', medication: 'Potassium Chloride', dose: '20mEq', time: '10:00', status: 'pending', route: 'Oral', priority: 'urgent' },
  { id: 6, patient: 'Mohammed Al-Farsi', patientId: 'P008', medication: 'Insulin Glargine', dose: '20U', time: '10:00', status: 'scheduled', route: 'Injection', priority: 'routine' },
  { id: 7, patient: 'James Wilson', patientId: 'P004', medication: 'Spironolactone 25mg', dose: '25mg', time: '12:00', status: 'scheduled', route: 'Oral', priority: 'routine' },
]

const vitalsData = [
  { id: 1, patient: 'James Wilson', patientId: 'P004', bp: '145/92', hr: 98, temp: 38.2, spo2: 94, rr: 22, time: '07:30', status: 'critical' },
  { id: 2, patient: 'Sarah Johnson', patientId: 'P001', bp: '128/82', hr: 76, temp: 36.8, spo2: 98, rr: 16, time: '08:00', status: 'normal' },
  { id: 3, patient: 'Ahmed Al-Rashid', patientId: 'P002', bp: '135/88', hr: 72, temp: 37.1, spo2: 97, rr: 18, time: '08:15', status: 'warning' },
  { id: 4, patient: 'Mohammed Al-Farsi', patientId: 'P008', bp: '140/90', hr: 80, temp: 36.9, spo2: 96, rr: 17, time: '09:00', status: 'warning' },
]

const careTasks = [
  { id: 1, patient: 'James Wilson', patientId: 'P004', task: 'Change IV line', priority: 'high', status: 'pending', assignedTo: 'Nurse Rachel Kim' },
  { id: 2, patient: 'James Wilson', patientId: 'P004', task: 'Monitor cardiac rhythm', priority: 'high', status: 'in-progress', assignedTo: 'Nurse Rachel Kim' },
  { id: 3, patient: 'Sarah Johnson', patientId: 'P001', task: 'Blood glucose check', priority: 'medium', status: 'completed', assignedTo: 'Nurse Amy Chen' },
  { id: 4, patient: 'Ahmed Al-Rashid', patientId: 'P002', task: 'Wound dressing change', priority: 'medium', status: 'pending', assignedTo: 'Nurse Lisa Park' },
  { id: 5, patient: 'Mohammed Al-Farsi', patientId: 'P008', task: 'Insulin injection', priority: 'medium', status: 'scheduled', assignedTo: 'Nurse Amy Chen' },
  { id: 6, patient: 'James Wilson', patientId: 'P004', task: 'Assist with mobility exercises', priority: 'low', status: 'scheduled', assignedTo: 'Nurse Lisa Park' },
]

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

function getMedStatus(status: string, isAr: boolean) {
  const map: Record<string, { label: string; color: string; icon: typeof CheckCircle2 }> = {
    completed: { label: isAr ? 'تم' : 'Done', color: 'bg-emerald-500/10 text-emerald-600', icon: CheckCircle2 },
    pending: { label: isAr ? 'معلق' : 'Pending', color: 'bg-amber-500/10 text-amber-600', icon: Timer },
    scheduled: { label: isAr ? 'مجدول' : 'Scheduled', color: 'bg-blue-500/10 text-blue-600', icon: Clock },
  }
  return map[status] || map.pending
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

export function NursingPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'

  const pendingMeds = medicationSchedule.filter(m => m.status === 'pending').length
  const completedMeds = medicationSchedule.filter(m => m.status === 'completed').length
  const pendingTasks = careTasks.filter(t => t.status !== 'completed').length
  const criticalPatients = vitalsData.filter(v => v.status === 'critical').length

  const kpiCards = [
    { label: isAr ? 'الأدوية المعلقة' : 'Pending Meds', value: pendingMeds, icon: Pill, color: 'text-amber-600', bg: 'bg-amber-500/10', sub: isAr ? `${completedMeds} تم` : `${completedMeds} done` },
    { label: isAr ? 'مهام الرعاية' : 'Care Tasks', value: pendingTasks, icon: ClipboardList, color: 'text-[#038387]', bg: 'bg-[#038387]/10', sub: isAr ? 'مهام نشطة' : 'active tasks' },
    { label: isAr ? 'مرضى حرجين' : 'Critical Patients', value: criticalPatients, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-500/10', sub: isAr ? 'يحتاجون مراقبة فورية' : 'need immediate attention' },
    { label: isAr ? 'الممرضون النشطون' : 'Active Nurses', value: 6, icon: UserRound, color: 'text-violet-600', bg: 'bg-violet-500/10', sub: isAr ? 'الوردية الحالية' : 'current shift' },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'محطة التمريض' : 'Nursing Station'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'إدارة المرضى والمهام التمريضية' : 'Patient care management and task coordination'}
          </p>
        </div>
        <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-xs">
          <HeartPulse className="w-3 h-3 text-[#038387]" />
          {isAr ? 'الوردية الصباحية نشطة' : 'Morning shift active'}
        </Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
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

      {/* Shift Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {shiftData.map((shift) => {
          const Icon = shift.icon
          return (
            <motion.div
              key={shift.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className={`${shift.active ? `border-[#038387]/30 ${shift.borderColor}` : ''} medical-card`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg ${shift.color} flex items-center justify-center`}>
                        <Icon className="w-4 h-4" />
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
                  <div className="flex items-center gap-2">
                    <UserRound className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{shift.nurses} {isAr ? 'ممرض(ة)' : 'nurse(s)'}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Medication Schedule */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-[#038387]" />
                <CardTitle className="text-base font-semibold">{isAr ? 'جدول الأدوية' : 'Medication Schedule'}</CardTitle>
              </div>
              <Badge variant="secondary" className="text-xs">{medicationSchedule.length} {isAr ? 'جرعات' : 'doses'}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px]">
              <div className="divide-y">
                {medicationSchedule.map((med) => {
                  const statusInfo = getMedStatus(med.status, isAr)
                  const StatusIcon = statusInfo.icon
                  return (
                    <div key={med.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                      <div className="text-center min-w-[44px]">
                        <p className="text-xs font-bold">{med.time}</p>
                      </div>
                      <div className="w-px h-10 bg-border" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-medium truncate">{med.medication}</p>
                          <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${getPriorityColor(med.priority)}`}>
                            {isAr ? (med.priority === 'urgent' ? 'عاجل' : 'روتين') : med.priority}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{med.patient} · {med.dose} · {med.route}</p>
                      </div>
                      <div className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${statusInfo.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusInfo.label}
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Vitals Tracking */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-[#038387]" />
                <CardTitle className="text-base font-semibold">{isAr ? 'متابعة العلامات الحيوية' : 'Vitals Tracking'}</CardTitle>
              </div>
              <Badge variant="secondary" className="text-xs">{vitalsData.length} {isAr ? 'مرضى' : 'patients'}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px]">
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
                    <div className="grid grid-cols-4 gap-2">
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
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Patient Care Tasks */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#038387]" />
              <CardTitle className="text-base font-semibold">{isAr ? 'مهام رعاية المرضى' : 'Patient Care Tasks'}</CardTitle>
            </div>
            <Badge variant="secondary" className="text-xs">{careTasks.length} {isAr ? 'مهام' : 'tasks'}</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {careTasks.map((task) => (
              <div key={task.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-colors">
                <div className={`w-2 h-full min-h-[36px] rounded-full ${task.priority === 'high' ? 'bg-rose-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{task.task}</p>
                    <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${getPriorityColor(task.priority)}`}>
                      {isAr ? (task.priority === 'high' ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض') : task.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{task.patient} · {task.assignedTo}</p>
                </div>
                <Badge variant="secondary" className={`text-[10px] px-2 py-0.5 ${getTaskStatusColor(task.status)}`}>
                  {isAr ? (task.status === 'completed' ? 'تم' : task.status === 'in-progress' ? 'قيد التنفيذ' : task.status === 'pending' ? 'معلق' : 'مجدول') : task.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
