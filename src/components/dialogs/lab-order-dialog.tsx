'use client'

import { useState } from 'react'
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
import { FlaskConical, Plus, AlertTriangle, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { mockPatients, mockDoctors } from '@/lib/mock-data'

const labTests = [
  'Complete Blood Count (CBC)',
  'Lipid Panel',
  'HbA1c',
  'Thyroid Panel (TSH, T3, T4)',
  'Liver Function Test (LFT)',
  'Kidney Function Test (KFT)',
  'Urinalysis',
  'Basic Metabolic Panel (BMP)',
  'Comprehensive Metabolic Panel (CMP)',
  'Blood Glucose Fasting',
  'CRP (C-Reactive Protein)',
  'ESR (Erythrocyte Sedimentation Rate)',
  'Prothrombin Time (PT/INR)',
  'D-Dimer',
  'Vitamin D',
  'Vitamin B12',
  'Iron Studies',
  'Uric Acid',
]

export function LabOrderDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    testName: '',
    category: 'Biochemistry',
    priority: 'routine',
    notes: '',
  })

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!formData.patientId || !formData.doctorId || !formData.testName) {
      toast.error(isAr ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/laboratory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          orderedDate: new Date().toISOString().split('T')[0],
          status: 'ordered',
        }),
      })
      if (response.ok) {
        const patient = mockPatients.find(p => p.id === formData.patientId)
        toast.success(isAr ? 'تم طلب التحليل بنجاح' : 'Lab test ordered successfully', {
          description: `${formData.testName} — ${patient?.name || ''}`,
        })
        onOpenChange(false)
      } else {
        toast.error(isAr ? 'فشل طلب التحليل' : 'Failed to order lab test')
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال' : 'Connection error')
    } finally {
      setSubmitting(false)
    }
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
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'المريض *' : 'Patient *'}</Label>
            <Select value={formData.patientId} onValueChange={v => updateField('patientId', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر المريض' : 'Select patient'} /></SelectTrigger>
              <SelectContent>
                {mockPatients.map(p => (
                  <SelectItem key={p.id} value={p.id}><span>{p.name}</span> <span className="text-muted-foreground text-xs">({p.id})</span></SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'الطبيب الطالب *' : 'Ordering Doctor *'}</Label>
            <Select value={formData.doctorId} onValueChange={v => updateField('doctorId', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر الطبيب' : 'Select doctor'} /></SelectTrigger>
              <SelectContent>
                {mockDoctors.map(d => (
                  <SelectItem key={d.id} value={d.id}><span>{d.name}</span> <span className="text-muted-foreground text-xs">({d.specialty})</span></SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'التحليل *' : 'Test *'}</Label>
            <Select value={formData.testName} onValueChange={v => updateField('testName', v)}>
              <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر التحليل' : 'Select test'} /></SelectTrigger>
              <SelectContent>
                {labTests.map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium">{isAr ? 'التصنيف' : 'Category'}</Label>
              <Select value={formData.category} onValueChange={v => updateField('category', v)}>
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Biochemistry">{isAr ? 'الكيمياء الحيوية' : 'Biochemistry'}</SelectItem>
                  <SelectItem value="Hematology">{isAr ? 'أمراض الدم' : 'Hematology'}</SelectItem>
                  <SelectItem value="Immunology">{isAr ? 'المناعة' : 'Immunology'}</SelectItem>
                  <SelectItem value="Microbiology">{isAr ? 'الأحياء الدقيقة' : 'Microbiology'}</SelectItem>
                  <SelectItem value="Endocrinology">{isAr ? 'الغدد الصماء' : 'Endocrinology'}</SelectItem>
                  <SelectItem value="Cardiac Markers">{isAr ? 'علامات القلب' : 'Cardiac Markers'}</SelectItem>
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
          </div>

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
            {submitting ? <span className="animate-spin mr-2">⏳</span> : <FlaskConical className="w-4 h-4 mr-2" />}
            {submitting ? (isAr ? 'جارٍ الطلب...' : 'Ordering...') : (isAr ? 'طلب التحليل' : 'Order Test')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
