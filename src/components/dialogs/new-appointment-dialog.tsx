'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { CalendarPlus, Clock, MapPin, User, Stethoscope } from 'lucide-react'
import { toast } from 'sonner'
import { mockDoctors, mockPatients } from '@/lib/mock-data'

export function NewAppointmentDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    date: '',
    time: '',
    duration: '30',
    type: 'consultation',
    notes: '',
    room: '',
  })

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!formData.patientId || !formData.doctorId || !formData.date || !formData.time) {
      toast.error(isAr ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (response.ok) {
        const patient = mockPatients.find(p => p.id === formData.patientId)
        toast.success(isAr ? 'تم جدولة الموعد بنجاح' : 'Appointment scheduled successfully', {
          description: `${isAr ? 'المريض' : 'Patient'}: ${patient?.name || formData.patientId}`,
        })
        onOpenChange(false)
      } else {
        toast.error(isAr ? 'فشل جدولة الموعد' : 'Failed to schedule appointment')
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال' : 'Connection error')
    } finally {
      setSubmitting(false)
    }
  }

  const availableDoctors = mockDoctors.filter(d => d.status === 'available')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0">
        <div className="bg-gradient-to-r from-[#038387] to-[#038387]/80 px-6 py-4">
          <DialogHeader>
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <CalendarPlus className="w-5 h-5" />
              {isAr ? 'موعد جديد' : 'New Appointment'}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isAr ? 'جدول موعد مع طبيب' : 'Schedule an appointment with a doctor'}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-4 space-y-4">
          {/* Patient */}
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              {isAr ? 'المريض *' : 'Patient *'}
            </Label>
            <Select value={formData.patientId} onValueChange={v => updateField('patientId', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر المريض' : 'Select patient'} /></SelectTrigger>
              <SelectContent>
                {mockPatients.map(p => (
                  <SelectItem key={p.id} value={p.id}>
                    <div className="flex items-center gap-2">
                      <span>{p.name}</span>
                      <span className="text-muted-foreground text-xs">({p.id})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Doctor */}
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5" />
              {isAr ? 'الطبيب *' : 'Doctor *'}
            </Label>
            <Select value={formData.doctorId} onValueChange={v => updateField('doctorId', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر الطبيب' : 'Select doctor'} /></SelectTrigger>
              <SelectContent>
                {availableDoctors.map(d => (
                  <SelectItem key={d.id} value={d.id}>
                    <div className="flex items-center gap-2">
                      <span>{d.name}</span>
                      <span className="text-muted-foreground text-xs">({d.specialty})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium flex items-center gap-1.5">
                <CalendarPlus className="w-3.5 h-3.5" />
                {isAr ? 'التاريخ *' : 'Date *'}
              </Label>
              <Input type="date" className="h-10" value={formData.date} onChange={e => updateField('date', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {isAr ? 'الوقت *' : 'Time *'}
              </Label>
              <Input type="time" className="h-10" value={formData.time} onChange={e => updateField('time', e.target.value)} />
            </div>
          </div>

          {/* Duration & Type */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium">{isAr ? 'المدة' : 'Duration'}</Label>
              <Select value={formData.duration} onValueChange={v => updateField('duration', v)}>
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 min</SelectItem>
                  <SelectItem value="30">30 min</SelectItem>
                  <SelectItem value="45">45 min</SelectItem>
                  <SelectItem value="60">60 min</SelectItem>
                  <SelectItem value="90">90 min</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">{isAr ? 'نوع الموعد' : 'Type'}</Label>
              <Select value={formData.type} onValueChange={v => updateField('type', v)}>
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="consultation">{isAr ? 'استشارة' : 'Consultation'}</SelectItem>
                  <SelectItem value="follow-up">{isAr ? 'متابعة' : 'Follow-up'}</SelectItem>
                  <SelectItem value="emergency">{isAr ? 'طوارئ' : 'Emergency'}</SelectItem>
                  <SelectItem value="telemedicine">{isAr ? 'طب عن بعد' : 'Telemedicine'}</SelectItem>
                  <SelectItem value="lab">{isAr ? 'تحليل' : 'Lab'}</SelectItem>
                  <SelectItem value="imaging">{isAr ? 'أشعة' : 'Imaging'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Room */}
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {isAr ? 'الغرفة' : 'Room'}
            </Label>
            <Select value={formData.room} onValueChange={v => updateField('room', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر غرفة' : 'Select room'} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Room 101">Room 101</SelectItem>
                <SelectItem value="Room 102">Room 102</SelectItem>
                <SelectItem value="Room 103">Room 103</SelectItem>
                <SelectItem value="Room 201">Room 201</SelectItem>
                <SelectItem value="Room 202">Room 202</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'ملاحظات' : 'Notes'}</Label>
            <Textarea placeholder={isAr ? 'ملاحظات إضافية...' : 'Additional notes...'} rows={2} value={formData.notes} onChange={e => updateField('notes', e.target.value)} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 pb-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-sm">
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button onClick={handleSubmit} disabled={submitting} className="text-sm bg-[#038387] hover:bg-[#038387]/90 text-white disabled:opacity-50">
            {submitting ? <span className="animate-spin mr-2">⏳</span> : <CalendarPlus className="w-4 h-4 mr-2" />}
            {submitting ? (isAr ? 'جارٍ الجدولة...' : 'Scheduling...') : (isAr ? 'جدول الموعد' : 'Schedule')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
