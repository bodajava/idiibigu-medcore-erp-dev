'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/store/app-store'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AlertTriangle, FlaskConical } from 'lucide-react'
import { toast } from 'sonner'
import { usePatients, useDoctors } from '@/hooks/use-api'
import { useLabTestCatalog, useCreateLabOrder } from '@/hooks/use-financial-clinical-api'
import { buildLabOrderPayload } from '@/lib/payload-builders'

export function LabOrderDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const { data: patients = [] } = usePatients()
  const { data: doctors = [] } = useDoctors()
  const { data: labTestCatalog = [] } = useLabTestCatalog()
  const createLabOrder = useCreateLabOrder()
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    testUuid: '',
    priority: 'routine',
    notes: '',
  })

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const activeTests = useMemo(() => labTestCatalog.filter(t => t.is_active), [labTestCatalog])

  const handleSubmit = () => {
    if (!formData.patientId || !formData.testUuid) {
      toast.error(isAr ? 'يرجى الملء الحقول المطلوبة' : 'Please fill in the required fields')
      return
    }
    const result = buildLabOrderPayload({
      patientId: formData.patientId,
      doctorId: formData.doctorId,
      testUuid: formData.testUuid,
      priority: formData.priority,
      notes: formData.notes,
    })
    if (!result.success) {
      toast.error(result.message)
      return
    }
    createLabOrder.mutate(result.data, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0">
        <div className="bg-gradient-to-r from-[#038387] to-[#038387]/80 px-6 py-4">
          <DialogHeader>
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <FlaskConical className="w-5 h-5" />
              {isAr ? 'طلب تحليل جديد' : 'New Lab Order'}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isAr ? 'اطلب تحليل مخبري للمريض' : 'Order a laboratory test for the patient'}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-4 space-y-4">
          {/* Patient */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'المريض *' : 'Patient *'}</Label>
            <Select value={formData.patientId} onValueChange={v => updateField('patientId', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر المريض' : 'Select patient'} /></SelectTrigger>
              <SelectContent>
                {patients.map(p => (
                  <SelectItem key={p.id} value={p.id}>
                    <span className="flex items-center gap-2">
                      <span>{p.name}</span>
                      <span className="text-muted-foreground text-xs">({p.nationalId})</span>
                    </span>
                  </SelectItem>
                ))}
                {patients.length === 0 && (
                  <SelectItem value="" disabled>{isAr ? 'لا يوجد مرضى' : 'No patients available'}</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Ordering Doctor */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'الطبيب الطالب *' : 'Ordering Doctor'}</Label>
            <Select value={formData.doctorId} onValueChange={v => updateField('doctorId', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر الطبيب' : 'Select doctor'} /></SelectTrigger>
              <SelectContent>
                {doctors.map(d => (
                  <SelectItem key={d.id} value={d.id}>
                    <span className="flex items-center gap-2">
                      <span>{d.name}</span>
                      <span className="text-muted-foreground text-xs">({d.specialty})</span>
                    </span>
                  </SelectItem>
                ))}
                {doctors.length === 0 && (
                  <SelectItem value="" disabled>{isAr ? 'لا يوجد أطباب' : 'No doctors available'}</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Lab Test */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'التحليل *' : 'Test *'}</Label>
            <Select value={formData.testUuid} onValueChange={v => updateField('testUuid', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر التحليل' : 'Select test'} /></SelectTrigger>
              <SelectContent>
                {activeTests.map(t => (
                  <SelectItem key={t.uuid} value={t.uuid}>
                    <div className="flex flex-col">
                      <span>{t.name}</span>
                      <span className="text-muted-foreground text-xs">{t.category} · ${Number(t.price)}</span>
                    </div>
                  </SelectItem>
                ))}
                {activeTests.length === 0 && (
                  <SelectItem value="" disabled>{isAr ? 'لا توجد فحوصات' : 'No tests available'}</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3" />
              {isAr ? 'الأولوية' : 'Priority'}
            </Label>
            <Select value={formData.priority} onValueChange={v => updateField('priority', v)}>
              <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="routine">{isAr ? 'عادي' : 'Routine'}</SelectItem>
                <SelectItem value="urgent">{isAr ? 'عاجل' : 'Urgent'}</SelectItem>
                <SelectItem value="stat">{isAr ? 'إسعافي' : 'STAT'}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'ملاحظات سريرية' : 'Clinical Notes'}</Label>
            <Textarea
              placeholder={isAr ? 'ملاحظات إضافية...' : 'Additional notes...'}
              rows={2}
              value={formData.notes}
              onChange={e => updateField('notes', e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 pb-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-sm">
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createLabOrder.isPending}
            className="text-sm bg-[#038387] hover:bg-[#038387]/90 text-white disabled:opacity-50"
          >
            {createLabOrder.isPending ? (
              <span className="animate-spin mr-2">⏳</span>
            ) : (
              <FlaskConical className="w-4 h-4 mr-2" />
            )}
            {createLabOrder.isPending ? (isAr ? 'جارٍ الطلب...' : 'Ordering...') : (isAr ? 'طلب التحليل' : 'Order Test')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
