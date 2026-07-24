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
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { X, Plus, UserPlus, Camera, Upload, Shield } from 'lucide-react'
import { toast } from 'sonner'

interface PatientFormData {
  name: string
  nameAr?: string
  nationalId: string
  phone: string
  email: string
  gender: string
  dob: string
  bloodType: string
  insurance: string
  insuranceProvider: string
  address: string
  emergencyContact: string
  emergencyPhone: string
  allergies: string[]
  chronicDiseases: string[]
  notes: string
}

export function PatientRegistrationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [step, setStep] = useState(1)
  const [allergyInput, setAllergyInput] = useState('')
  const [diseaseInput, setDiseaseInput] = useState('')
  const [formData, setFormData] = useState<PatientFormData>({
    name: '', nationalId: '', phone: '', email: '', gender: 'male',
    dob: '', bloodType: '', insurance: 'no', insuranceProvider: '',
    address: '', emergencyContact: '', emergencyPhone: '',
    allergies: [], chronicDiseases: [], notes: '',
  })

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const addAllergy = () => {
    if (allergyInput.trim() && !formData.allergies.includes(allergyInput.trim())) {
      setFormData(prev => ({ ...prev, allergies: [...prev.allergies, allergyInput.trim()] }))
      setAllergyInput('')
    }
  }

  const addDisease = () => {
    if (diseaseInput.trim() && !formData.chronicDiseases.includes(diseaseInput.trim())) {
      setFormData(prev => ({ ...prev, chronicDiseases: [...prev.chronicDiseases, diseaseInput.trim()] }))
      setDiseaseInput('')
    }
  }

  const removeItem = (field: 'allergies' | 'chronicDiseases', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }))
  }

  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const response = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          nationalId: formData.nationalId,
          phone: formData.phone,
          email: formData.email,
          gender: formData.gender,
          dob: formData.dob,
          bloodType: formData.bloodType,
          insurance: formData.insurance === 'yes' ? 'yes' : 'no',
          insuranceProvider: formData.insuranceProvider,
          address: formData.address,
          emergencyContact: formData.emergencyContact,
          allergies: formData.allergies,
          chronicDiseases: formData.chronicDiseases,
        }),
      })
      if (response.ok) {
        toast.success(isAr ? 'تم تسجيل المريض بنجاح' : 'Patient registered successfully', {
            description: formData.name,
          })
        onOpenChange(false)
        setStep(1)
      } else {
        toast.error(isAr ? 'فشل تسجيل المريض' : 'Failed to register patient')
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال بالخادم' : 'Server connection error')
    } finally {
      setSubmitting(false)
    }
  }

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setStep(1) }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        {/* Custom Header with Gradient */}
        <div className="bg-gradient-to-r from-[#038387] to-[#038387]/80 px-6 py-4">
          <DialogHeader>
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              {isAr ? 'تسجيل مريض جديد' : 'Register New Patient'}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isAr ? 'أدخل بيانات المريض الأساسية' : 'Enter the patient\'s basic information'}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Step Indicator */}
        <div className="px-6 pt-4 pb-2">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <button
                  onClick={() => setStep(s)}
                  className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                    step >= s
                      ? 'bg-[#038387] text-white shadow-md shadow-[#038387]/20'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {s}
                </button>
                {s < 3 && (
                  <div className={`h-0.5 flex-1 rounded-full ${step > s ? 'bg-[#038387]' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
            <span>{isAr ? 'معلومات أساسية' : 'Basic Info'}</span>
            <span>{isAr ? 'تاريخ طبي' : 'Medical History'}</span>
            <span>{isAr ? 'جهة اتصال طوارئ' : 'Emergency Contact'}</span>
          </div>
        </div>

        <div className="px-6 pb-6">
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'الاسم الكامل *' : 'Full Name *'}</Label>
                    <Input placeholder={isAr ? 'أدخل اسم المريض' : 'Enter patient name'} className="h-10" value={formData.name} onChange={e => updateField('name', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'الرقم الوطني / رقم الهوية' : 'National ID / Passport'}</Label>
                    <Input placeholder={isAr ? 'رقم الهوية' : 'ID number'} className="h-10" value={formData.nationalId} onChange={e => updateField('nationalId', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'رقم الهاتف *' : 'Phone Number *'}</Label>
                    <Input placeholder="+1-555-0000" className="h-10" value={formData.phone} onChange={e => updateField('phone', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'البريد الإلكتروني' : 'Email'}</Label>
                    <Input placeholder="patient@email.com" type="email" className="h-10" value={formData.email} onChange={e => updateField('email', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'الجنس *' : 'Gender *'}</Label>
                    <Select value={formData.gender} onValueChange={v => updateField('gender', v)}>
                      <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">{isAr ? 'ذكر' : 'Male'}</SelectItem>
                        <SelectItem value="female">{isAr ? 'أنثى' : 'Female'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'تاريخ الميلاد' : 'Date of Birth'}</Label>
                    <Input type="date" className="h-10" value={formData.dob} onChange={e => updateField('dob', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'فصيلة الدم' : 'Blood Type'}</Label>
                    <Select value={formData.bloodType} onValueChange={v => updateField('bloodType', v)}>
                      <SelectTrigger className="h-10"><SelectValue placeholder={isAr ? 'اختر' : 'Select'} /></SelectTrigger>
                      <SelectContent>
                        {bloodTypes.map(bt => (
                          <SelectItem key={bt} value={bt}>{bt}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">{isAr ? 'العنوان' : 'Address'}</Label>
                    <Input placeholder={isAr ? 'عنوان المريض' : 'Patient address'} className="h-10" value={formData.address} onChange={e => updateField('address', e.target.value)} />
                  </div>
                </div>

                {/* Insurance */}
                <div className="mt-2 p-4 rounded-xl bg-muted/50 border">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="w-4 h-4 text-[#038387]" />
                    <span className="text-sm font-medium">{isAr ? 'التأمين' : 'Insurance'}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">{isAr ? 'لديه تأمين؟' : 'Has Insurance?'}</Label>
                      <Select value={formData.insurance} onValueChange={v => updateField('insurance', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">{isAr ? 'نعم' : 'Yes'}</SelectItem>
                          <SelectItem value="no">{isAr ? 'لا' : 'No'}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {formData.insurance === 'yes' && (
                      <div className="space-y-2">
                        <Label className="text-xs font-medium">{isAr ? 'شركة التأمين' : 'Insurance Provider'}</Label>
                        <Input placeholder={isAr ? 'اسم شركة التأمين' : 'Provider name'} className="h-10" value={formData.insuranceProvider} onChange={e => updateField('insuranceProvider', e.target.value)} />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Medical History */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Allergies */}
                <div className="p-4 rounded-xl border">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-semibold">{isAr ? 'الحساسية' : 'Allergies'}</Label>
                    <Badge variant="outline" className="text-[10px]">{formData.allergies.length} {isAr ? 'عناصر' : 'items'}</Badge>
                  </div>
                  <div className="flex gap-2 mb-2">
                    <Input placeholder={isAr ? 'أدخل الحساسية...' : 'Add allergy...'} className="h-9 flex-1" value={allergyInput} onChange={e => setAllergyInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAllergy())} />
                    <Button variant="outline" size="sm" className="h-9 px-3" onClick={addAllergy}>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {formData.allergies.map((a, i) => (
                      <Badge key={i} variant="secondary" className="gap-1 pl-2.5 pr-1 py-1 bg-rose-500/10 text-rose-600 text-xs">
                        {a}
                        <button onClick={() => removeItem('allergies', i)} className="hover:bg-rose-500/20 rounded-full p-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Chronic Diseases */}
                <div className="p-4 rounded-xl border">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-semibold">{isAr ? 'الأمراض المزمنة' : 'Chronic Diseases'}</Label>
                    <Badge variant="outline" className="text-[10px]">{formData.chronicDiseases.length} {isAr ? 'عناصر' : 'items'}</Badge>
                  </div>
                  <div className="flex gap-2 mb-2">
                    <Input placeholder={isAr ? 'أدخل المرض المزمن...' : 'Add condition...'} className="h-9 flex-1" value={diseaseInput} onChange={e => setDiseaseInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addDisease())} />
                    <Button variant="outline" size="sm" className="h-9 px-3" onClick={addDisease}>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {formData.chronicDiseases.map((d, i) => (
                      <Badge key={i} variant="secondary" className="gap-1 pl-2.5 pr-1 py-1 bg-amber-500/10 text-amber-600 text-xs">
                        {d}
                        <button onClick={() => removeItem('chronicDiseases', i)} className="hover:bg-amber-500/20 rounded-full p-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">{isAr ? 'ملاحظات إضافية' : 'Additional Notes'}</Label>
                  <Textarea placeholder={isAr ? 'أي ملاحظات إضافية...' : 'Any additional notes...'} rows={3} value={formData.notes} onChange={e => updateField('notes', e.target.value)} />
                </div>
              </motion.div>
            )}

            {/* Step 3: Emergency Contact */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/50">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center">
                      <span className="text-rose-600 text-sm font-bold">!</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-rose-800 dark:text-rose-200">{isAr ? 'جهة اتصال الطوارئ' : 'Emergency Contact'}</p>
                      <p className="text-xs text-rose-600 dark:text-rose-300">{isAr ? 'شخص للاتصال به في حالات الطوارئ' : 'Person to contact in case of emergency'}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">{isAr ? 'اسم جهة الاتصال *' : 'Contact Name *'}</Label>
                      <Input placeholder={isAr ? 'الاسم الكامل' : 'Full name'} className="h-10" value={formData.emergencyContact} onChange={e => updateField('emergencyContact', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">{isAr ? 'رقم الهاتف *' : 'Phone Number *'}</Label>
                      <Input placeholder="+1-555-0000" className="h-10" value={formData.emergencyPhone} onChange={e => updateField('emergencyPhone', e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="p-4 rounded-xl border bg-muted/30">
                  <p className="text-xs font-semibold mb-2">{isAr ? 'ملخص التسجيل' : 'Registration Summary'}</p>
                  <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                    <span className="text-muted-foreground">{isAr ? 'الاسم' : 'Name'}:</span>
                    <span className="font-medium">{formData.name || '-'}</span>
                    <span className="text-muted-foreground">{isAr ? 'الهاتف' : 'Phone'}:</span>
                    <span className="font-medium">{formData.phone || '-'}</span>
                    <span className="text-muted-foreground">{isAr ? 'فصيلة الدم' : 'Blood'}:</span>
                    <span className="font-medium">{formData.bloodType || '-'}</span>
                    <span className="text-muted-foreground">{isAr ? 'الحساسية' : 'Allergies'}:</span>
                    <span className="font-medium">{formData.allergies.length > 0 ? formData.allergies.join(', ') : isAr ? 'لا يوجد' : 'None'}</span>
                    <span className="text-muted-foreground">{isAr ? 'الأمراض المزمنة' : 'Chronic'}:</span>
                    <span className="font-medium">{formData.chronicDiseases.length > 0 ? formData.chronicDiseases.join(', ') : isAr ? 'لا يوجد' : 'None'}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Navigation */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="text-sm">
              {isAr ? 'إلغاء' : 'Cancel'}
            </Button>
            <div className="flex gap-2">
              {step > 1 && (
                <Button variant="outline" onClick={() => setStep(step - 1)} className="text-sm">
                  {isAr ? 'السابق' : 'Previous'}
                </Button>
              )}
              {step < 3 ? (
                <Button onClick={() => setStep(step + 1)} className="text-sm bg-[#038387] hover:bg-[#038387]/90 text-white">
                  {isAr ? 'التالي' : 'Next'}
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={submitting} className="text-sm bg-[#038387] hover:bg-[#038387]/90 text-white disabled:opacity-50">
                  {submitting ? <span className="animate-spin mr-2">⏳</span> : <UserPlus className="w-4 h-4 mr-2" />}
                  {submitting ? (isAr ? 'جارٍ التسجيل...' : 'Registering...') : (isAr ? 'تسجيل المريض' : 'Register Patient')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
