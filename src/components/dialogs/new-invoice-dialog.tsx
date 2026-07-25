'use client'

import { useState, useMemo } from 'react'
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
import { Separator } from '@/components/ui/separator'
import { Receipt, Plus, X, Trash2, Calculator } from 'lucide-react'
import { toast } from 'sonner'
import { mockPatients } from '@/lib/mock-data'

interface InvoiceItem {
  name: string
  description: string
  quantity: number
  unitPrice: number
}

export function NewInvoiceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [submitting, setSubmitting] = useState(false)
  const [patientId, setPatientId] = useState('')
  const [items, setItems] = useState<InvoiceItem[]>([
    { name: '', description: '', quantity: 1, unitPrice: 0 },
  ])
  const [discountPercent, setDiscountPercent] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [notes, setNotes] = useState('')

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0), [items])
  const taxAmount = useMemo(() => subtotal * 0.15, [subtotal])
  const discountAmount = useMemo(() => subtotal * (discountPercent / 100), [subtotal, discountPercent])
  const total = useMemo(() => subtotal + taxAmount - discountAmount, [subtotal, taxAmount, discountAmount])

  const addItem = () => {
    setItems(prev => [...prev, { name: '', description: '', quantity: 1, unitPrice: 0 }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(prev => prev.filter((_, i) => i !== index))
    }
  }

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    setItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  const handleSubmit = async () => {
    if (!patientId) {
      toast.error(isAr ? 'يرجى اختيار المريض' : 'Please select a patient')
      return
    }
    const validItems = items.filter(item => item.name.trim() && item.unitPrice > 0)
    if (validItems.length === 0) {
      toast.error(isAr ? 'يرجى إضافة عنصر واحد على الأقل' : 'Please add at least one item')
      return
    }
    if (!paymentMethod) {
      toast.error(isAr ? 'يرجى اختيار طريقة الدفع' : 'Please select a payment method')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId,
          date: new Date().toISOString().split('T')[0],
          items: validItems,
          amount: total,
          paid: 0,
          tax: taxAmount,
          discount: discountAmount,
          paymentMethod,
          notes,
          status: 'pending',
        }),
      })
      if (response.ok) {
        const patient = mockPatients.find(p => p.id === patientId)
        toast.success(isAr ? 'تم إنشاء الفاتورة بنجاح' : 'Invoice created successfully', {
          description: `${isAr ? 'المريض' : 'Patient'}: ${patient?.name || ''} · $${total.toFixed(2)}`,
        })
        resetForm()
        onOpenChange(false)
      } else {
        toast.error(isAr ? 'فشل إنشاء الفاتورة' : 'Failed to create invoice')
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال' : 'Connection error')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setPatientId('')
    setItems([{ name: '', description: '', quantity: 1, unitPrice: 0 }])
    setDiscountPercent(0)
    setPaymentMethod('')
    setNotes('')
  }

  const selectedPatient = mockPatients.find(p => p.id === patientId)

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v) }}>
      <DialogContent className="max-w-2xl p-0 max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#038387] to-[#038387]/80 px-6 py-4 rounded-t-lg">
          <DialogHeader>
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              {isAr ? 'إنشاء فاتورة جديدة' : 'Create New Invoice'}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isAr ? 'إنشاء فاتورة لخدمات المريض' : 'Create an invoice for patient services'}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-4 space-y-5 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Section 1: Patient Selection */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'المريض *' : 'Patient *'}</Label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger className="h-10">
                <SelectValue placeholder={isAr ? 'اختر المريض...' : 'Select patient...'} />
              </SelectTrigger>
              <SelectContent>
                {mockPatients.map(p => (
                  <SelectItem key={p.id} value={p.id}>
                    <span className="flex items-center gap-2">
                      <span>{p.name}</span>
                      <span className="text-muted-foreground text-xs">({p.id})</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPatient && (
              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/50 text-xs">
                <div className="flex-1 grid grid-cols-2 gap-1.5">
                  <span className="text-muted-foreground">{isAr ? 'التأمين' : 'Insurance'}:</span>
                  <span className="font-medium">{selectedPatient.insurance}</span>
                  <span className="text-muted-foreground">{isAr ? 'الرصيد' : 'Balance'}:</span>
                  <span className="font-medium">${selectedPatient.balance.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Section 2: Invoice Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-[#038387]" />
                {isAr ? 'عناصر الفاتورة' : 'Invoice Items'}
              </Label>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={addItem}>
                <Plus className="w-3 h-3 mr-1" />
                {isAr ? 'إضافة عنصر' : 'Add Item'}
              </Button>
            </div>

            {/* Table header */}
            <div className="hidden md:grid md:grid-cols-12 gap-2 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              <div className="col-span-3">{isAr ? 'الخدمة' : 'Service'}</div>
              <div className="col-span-3">{isAr ? 'الوصف' : 'Description'}</div>
              <div className="col-span-2">{isAr ? 'الكمية' : 'Qty'}</div>
              <div className="col-span-2">{isAr ? 'السعر' : 'Unit Price'}</div>
              <div className="col-span-1 text-right">{isAr ? 'الإجمالي' : 'Total'}</div>
              <div className="col-span-1" />
            </div>

            {/* Items */}
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={index} className="p-3 rounded-lg border bg-muted/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-muted-foreground">
                      {isAr ? 'عنصر' : 'Item'} #{index + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        onClick={() => removeItem(index)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Mobile: Stacked layout */}
                  <div className="md:hidden space-y-2">
                    <Input
                      placeholder={isAr ? 'اسم الخدمة *' : 'Service Name *'}
                      className="h-8 text-xs"
                      value={item.name}
                      onChange={e => updateItem(index, 'name', e.target.value)}
                    />
                    <Input
                      placeholder={isAr ? 'الوصف' : 'Description'}
                      className="h-8 text-xs"
                      value={item.description}
                      onChange={e => updateItem(index, 'description', e.target.value)}
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px] text-muted-foreground">{isAr ? 'الكمية' : 'Qty'}</Label>
                        <Input
                          type="number"
                          min={1}
                          className="h-8 text-xs"
                          value={item.quantity}
                          onChange={e => updateItem(index, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] text-muted-foreground">{isAr ? 'السعر' : 'Price'}</Label>
                        <Input
                          type="number"
                          min={0}
                          className="h-8 text-xs"
                          value={item.unitPrice || ''}
                          onChange={e => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] text-muted-foreground">{isAr ? 'الإجمالي' : 'Total'}</Label>
                        <div className="h-8 flex items-center text-xs font-semibold px-2 border rounded-md bg-muted/50">
                          ${(item.quantity * item.unitPrice).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Desktop: Grid layout */}
                  <div className="hidden md:grid md:grid-cols-12 gap-2 items-center">
                    <div className="col-span-3">
                      <Input
                        placeholder={isAr ? 'اسم الخدمة' : 'Service Name'}
                        className="h-8 text-xs"
                        value={item.name}
                        onChange={e => updateItem(index, 'name', e.target.value)}
                      />
                    </div>
                    <div className="col-span-3">
                      <Input
                        placeholder={isAr ? 'الوصف' : 'Description'}
                        className="h-8 text-xs"
                        value={item.description}
                        onChange={e => updateItem(index, 'description', e.target.value)}
                      />
                    </div>
                    <div className="col-span-2">
                      <Input
                        type="number"
                        min={1}
                        className="h-8 text-xs"
                        value={item.quantity}
                        onChange={e => updateItem(index, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                      />
                    </div>
                    <div className="col-span-2">
                      <Input
                        type="number"
                        min={0}
                        className="h-8 text-xs"
                        value={item.unitPrice || ''}
                        onChange={e => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-1 text-right text-xs font-semibold text-[#038387]">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </div>
                    <div className="col-span-1 flex justify-center">
                      {items.length > 1 && (
                        <button
                          onClick={() => removeItem(index)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Section 3: Summary */}
          <div className="rounded-lg border bg-muted/30 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{isAr ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span className="font-medium">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {isAr ? 'الضريبة (15%)' : 'Tax (15%)'}
              </span>
              <span className="font-medium">${taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-2">
                {isAr ? 'خصم' : 'Discount'}
                <Input
                  type="number"
                  min={0}
                  max={100}
                  className="w-16 h-6 text-xs text-center"
                  value={discountPercent || ''}
                  onChange={e => setDiscountPercent(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                />
                <span className="text-xs">%</span>
              </span>
              <span className="font-medium text-rose-500">-${discountAmount.toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between text-lg font-bold">
              <span className="text-[#038387]">{isAr ? 'الإجمالي' : 'Total'}</span>
              <span className="text-[#038387]">${total.toFixed(2)}</span>
            </div>
          </div>

          <Separator />

          {/* Section 4: Payment Method & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">{isAr ? 'طريقة الدفع *' : 'Payment Method *'}</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder={isAr ? 'اختر طريقة الدفع...' : 'Select payment method...'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">{isAr ? 'نقدي' : 'Cash'}</SelectItem>
                  <SelectItem value="card">{isAr ? 'بطاقة ائتمان' : 'Credit Card'}</SelectItem>
                  <SelectItem value="insurance">{isAr ? 'تأمين' : 'Insurance'}</SelectItem>
                  <SelectItem value="bank">{isAr ? 'تحويل بنكي' : 'Bank Transfer'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">{isAr ? 'ملاحظات' : 'Notes'}</Label>
              <Textarea
                placeholder={isAr ? 'ملاحظات إضافية...' : 'Additional notes...'}
                rows={3}
                className="text-xs resize-none"
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 pb-4 pt-2 border-t">
          <Button variant="outline" onClick={() => { resetForm(); onOpenChange(false) }} className="text-sm">
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="text-sm bg-[#038387] hover:bg-[#038387]/90 text-white disabled:opacity-50"
          >
            {submitting ? (
              <span className="animate-spin mr-2">⏳</span>
            ) : (
              <Receipt className="w-4 h-4 mr-2" />
            )}
            {submitting ? (isAr ? 'جارٍ الإنشاء...' : 'Creating...') : (isAr ? 'إنشاء الفاتورة' : 'Create Invoice')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
