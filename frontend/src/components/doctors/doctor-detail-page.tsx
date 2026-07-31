'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { useDoctor, useAppointments } from '@/hooks/use-api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft, ArrowRight, Star, Users, Clock, Phone, Mail, GraduationCap,
  Calendar, FileText, Activity, Award, Stethoscope, UserCircle, ClipboardList,
} from 'lucide-react'

import { usePrescriptions } from '@/hooks/use-financial-clinical-api'
import type { Prescription } from '@/lib/contracts/financial-clinical'
import { type DoctorStatus } from '@/lib/contracts/doctors'

const statusColors: Record<DoctorStatus, string> = {
  available: 'bg-green-500',
  busy: 'bg-amber-500',
  'off-duty': 'bg-gray-400',
  'on-leave': 'bg-blue-500',
}

const statusLabels: Record<DoctorStatus, { en: string; ar: string }> = {
  available: { en: 'Available', ar: '\u0645\u062a\u0627\u062d' },
  busy: { en: 'Busy', ar: '\u0645\u0634\u063a\u0648\u0644' },
  'off-duty': { en: 'Off Duty', ar: '\u063a\u064a\u0631 \u0645\u062a\u0627\u062d' },
  'on-leave': { en: 'On Leave', ar: '\u0641\u064a \u0625\u062c\u0627\u0632\u0629' },
}

function formatScheduleDuration(start: string, end: string): string {
  const startParts = start.split(':')
  const endParts = end.split(':')

  const sh = Number(startParts[0])
  const sm = Number(startParts[1])
  const eh = Number(endParts[0])
  const em = Number(endParts[1])

  if (
    !Number.isFinite(sh) ||
    !Number.isFinite(sm) ||
    !Number.isFinite(eh) ||
    !Number.isFinite(em)
  ) {
    return '—'
  }

  const durationHours = (eh * 60 + em - (sh * 60 + sm)) / 60
  if (!Number.isFinite(durationHours) || durationHours <= 0) {
    return '—'
  }

  return `${durationHours}h`
}

export function DoctorDetailPage() {
  const { language, selectedDoctorId, setCurrentPage } = useAppStore()
  const isAr = language === 'ar'
  const [consultationNote, setConsultationNote] = useState('')

  const { data: doctor, isLoading: doctorLoading } = useDoctor(selectedDoctorId || '')
  const { data: allAppointments = [] } = useAppointments()
  const { data: allPrescriptions = [] } = usePrescriptions()

  if (doctorLoading) {
    return <div className="p-8 text-center text-gray-500">{isAr ? '\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u062d\u0645\u064a\u0644...' : 'Loading...'}</div>
  }

  if (!doctor) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 mb-4">{isAr ? '\u0627\u0644\u0637\u0628\u064a\u0628 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f' : 'Doctor not found'}</p>
        <Button onClick={() => setCurrentPage('doctors')}>
          {isAr ? '\u0627\u0644\u0639\u0648\u062f\u0629 \u0644\u0644\u0623\u0637\u0628\u0627\u0621' : 'Back to Doctors'}
        </Button>
      </div>
    )
  }

  const doctorAppointments = allAppointments.filter((a) => a.doctorId === doctor.id)
  const doctorPrescriptions: Prescription[] = allPrescriptions.filter(
    (p) => p.doctor?.uuid === doctor.id || p.doctor?.name === doctor.name
  )
  const todayAppointments = doctorAppointments.filter((a) => a.date === '2025-01-15')
  const completedToday = todayAppointments.filter((a) => a.status === 'completed').length

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Back Button */}
      <motion.div variants={item}>
        <Button variant="ghost" className="text-[#038387] hover:text-[#038387]/80 hover:bg-[#038387]/5" onClick={() => setCurrentPage('doctors')}>
          {isAr ? <ArrowRight className="mr-2 h-4 w-4" /> : <ArrowLeft className="mr-2 h-4 w-4" />}
          {isAr ? '\u0627\u0644\u0639\u0648\u062f\u0629 \u0644\u0644\u0623\u0637\u0628\u0627\u0621' : 'Back to Doctors'}
        </Button>
      </motion.div>

      {/* Profile Header */}
      <motion.div variants={item}>
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarFallback className="bg-[#038387]/10 text-[#038387] font-bold text-2xl">
                    {doctor.name.split(' ').slice(-2).map((n) => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <span className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-3 border-white ${statusColors[doctor.status]}`} />
              </div>
              <div className="flex-1">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{isAr && doctor.nameAr ? doctor.nameAr : doctor.name}</h1>
                    <p className="text-[#038387] font-semibold text-lg">{doctor.specialty}</p>
                    <p className="text-sm text-gray-500">{doctor.department}</p>
                  </div>
                  <Badge variant="secondary" className={`${statusColors[doctor.status]}/15 text-gray-700 self-start`}>
                    <span className={`mr-1.5 inline-block h-2.5 w-2.5 rounded-full ${statusColors[doctor.status]}`} />
                    {statusLabels[doctor.status][language]}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1.5"><Mail className="h-4 w-4" />{doctor.email}</span>
                  <span className="flex items-center gap-1.5"><Phone className="h-4 w-4" />{doctor.phone}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4" />{doctor.education}</span>
                  <span className="flex items-center gap-1.5"><Award className="h-4 w-4" />{doctor.experience} {isAr ? '\u0633\u0646\u0629 \u062e\u0628\u0631\u0629' : 'yrs exp'}</span>
                  <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-500 fill-amber-500" />{doctor.rating}/5.0</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats */}
      <motion.div variants={item} className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[
          { label: isAr ? 'مرضى اليوم' : 'Patients Today', value: doctor.patientsToday, icon: Users, color: 'text-[#038387]' },
          { label: isAr ? 'إجمالي المرضى' : 'Total Patients', value: (doctor.totalPatients ?? 0).toLocaleString(), icon: UserCircle, color: 'text-blue-600' },
          { label: isAr ? 'مكتمل اليوم' : 'Completed Today', value: completedToday, icon: Activity, color: 'text-green-600' },
          { label: isAr ? 'رسوم الاستشارة' : 'Consultation Fee', value: `$${doctor.fee}`, icon: FileText, color: 'text-purple-600' },
        ].map((stat) => (
          <Card key={stat.label} className="medical-card">
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`${stat.color} p-2.5 rounded-lg bg-gray-50`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={item}>
        <Tabs defaultValue="schedule" className="space-y-4">
          <TabsList className="bg-gray-100">
            <TabsTrigger value="schedule" className="data-[state=active]:bg-[#038387] data-[state=active]:text-white"><Calendar className="mr-2 h-4 w-4" />{isAr ? 'الجدول' : 'Schedule'}</TabsTrigger>
            <TabsTrigger value="patients" className="data-[state=active]:bg-[#038387] data-[state=active]:text-white"><Users className="mr-2 h-4 w-4" />{isAr ? 'المرضى' : 'Patients'}</TabsTrigger>
            <TabsTrigger value="prescriptions" className="data-[state=active]:bg-[#038387] data-[state=active]:text-white"><ClipboardList className="mr-2 h-4 w-4" />{isAr ? 'الوصفات' : 'Rx'}</TabsTrigger>
            <TabsTrigger value="notes" className="data-[state=active]:bg-[#038387] data-[state=active]:text-white"><FileText className="mr-2 h-4 w-4" />{isAr ? 'ملاحظات' : 'Notes'}</TabsTrigger>
          </TabsList>

          <TabsContent value="schedule">
            <Card>
              <CardHeader><CardTitle>{isAr ? 'الجدول الأسبوعي' : 'Weekly Schedule'}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {doctor.schedule.map((s) => (
                    <div key={s.day} className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#038387]/10 text-[#038387] font-semibold text-sm">{s.day}</div>
                        <div><p className="font-medium">{isAr ? 'ساعات العمل' : 'Working Hours'}</p><p className="text-sm text-gray-500">{s.start} \u2014 {s.end}</p></div>
                      </div>
                      <Badge variant="outline" className="text-[#038387] border-[#038387]/30">
                        {formatScheduleDuration(s.start, s.end)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="patients">
            <Card>
              <CardHeader><CardTitle>{isAr ? 'مواعيد اليوم' : 'Today Appointments'} ({todayAppointments.length})</CardTitle></CardHeader>
              <CardContent>
                {todayAppointments.length === 0 ? (
                  <div className="text-center py-8 text-gray-400"><Users className="h-10 w-10 mx-auto mb-2" /><p>{isAr ? 'لا توجد مواعيد اليوم' : 'No appointments today'}</p></div>
                ) : (
                  <div className="space-y-3">
                    {todayAppointments.map((appt) => (
                      <div key={appt.id} className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9"><AvatarFallback className="bg-gray-100 text-gray-600 text-xs font-medium">{appt.patientName.split(' ').map((n) => n[0]).join('')}</AvatarFallback></Avatar>
                          <div><p className="font-medium text-sm">{appt.patientName}</p><p className="text-xs text-gray-500">{appt.type} \u2022 {appt.room}</p></div>
                        </div>
                        <div className="text-end"><p className="text-sm font-medium">{appt.time}</p><Badge variant="secondary" className={`text-[10px] ${appt.status==='completed'?'bg-green-100 text-green-700':appt.status==='in-progress'?'bg-amber-100 text-amber-700':'bg-gray-100 text-gray-600'}`}>{appt.status}</Badge></div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prescriptions">
            <Card>
              <CardHeader><CardTitle>{isAr ? 'الوصفات الطبية' : 'Prescriptions'} ({doctorPrescriptions.length})</CardTitle></CardHeader>
              <CardContent>
                {doctorPrescriptions.length === 0 ? (
                  <div className="text-center py-8 text-gray-400"><ClipboardList className="h-10 w-10 mx-auto mb-2" /><p>{isAr ? 'لا توجد وصفات' : 'No prescriptions'}</p></div>
                ) : (
                  <div className="space-y-3">
                    {doctorPrescriptions.map((rx) => (
                      <div key={rx.uuid} className="rounded-lg border p-4 hover:bg-gray-50">
                        <div className="flex items-center justify-between mb-2">
                          <div><p className="font-medium text-sm">{rx.patient?.name || 'Patient'}</p><p className="text-xs text-gray-500">{rx.prescription_number} \u2022 {rx.prescribed_at}</p></div>
                          <Badge variant="outline" className={rx.status==='active'?'text-green-600 border-green-300':'text-gray-500 border-gray-300'}>{rx.status}</Badge>
                        </div>
                        <div className="flex flex-wrap gap-1.5">{(rx.items || []).map((med, i: number) => (<Badge key={i} variant="secondary" className="text-[10px]">{med.medication?.generic_name || 'Medication'} \u2014 {med.dosage || '500mg'}</Badge>))}</div>
                        {rx.notes && <p className="mt-2 text-xs text-gray-500 italic">{rx.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <Card>
              <CardHeader><CardTitle>{isAr ? 'ملاحظات الاستشارة' : 'Consultation Notes'}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Textarea placeholder={isAr ? 'أضف ملاحظات استشارة جديدة...' : 'Add new consultation notes...'} value={consultationNote} onChange={(e) => setConsultationNote(e.target.value)} rows={6} className="resize-none" />
                <div className="flex justify-end"><Button className="bg-[#038387] hover:bg-[#038387]/90">{isAr ? 'حفظ الملاحظات' : 'Save Notes'}</Button></div>
                <Separator />
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-gray-700">{isAr ? 'ملاحظات سابقة' : 'Previous Notes'}</h4>
                  <div className="rounded-lg border bg-gray-50 p-4">
                    <div className="flex items-center justify-between mb-2"><p className="text-xs font-medium text-[#038387]">Cardiac Evaluation</p><p className="text-[10px] text-gray-400">2025-01-15</p></div>
                    <p className="text-sm text-gray-600">Patient presenting with chest pain. Echocardiogram and blood work ordered. Continuous monitoring required.</p>
                  </div>
                  <div className="rounded-lg border bg-gray-50 p-4">
                    <div className="flex items-center justify-between mb-2"><p className="text-xs font-medium text-[#038387]">Blood Sugar Follow-up</p><p className="text-[10px] text-gray-400">2025-01-14</p></div>
                    <p className="text-sm text-gray-600">HbA1c elevated (7.8%). Metformin dosage adjusted. Follow-up in one month.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
