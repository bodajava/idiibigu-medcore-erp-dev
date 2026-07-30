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
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Package, ShoppingCart, AlertTriangle, Minus, Plus, CalendarDays } from 'lucide-react'
import { toast } from 'sonner'
import { mockMedicines } from '@/lib/mock-data'

export function PharmacyReorderDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [submitting, setSubmitting] = useState(false)
  const [medicineId, setMedicineId] = useState('')
  const [reorderQty, setReorderQty] = useState(50)
  const [supplier, setSupplier] = useState('')
  const [priority, setPriority] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [notes, setNotes] = useState('')

  const selectedMedicine = useMemo(() => mockMedicines.find(m => m.id === medicineId), [medicineId])

  const costEstimate = useMemo(() => {
    if (!selectedMedicine) return 0
    return selectedMedicine.price * reorderQty
  }, [selectedMedicine, reorderQty])

  const stockPercent = useMemo(() => {
    if (!selectedMedicine) return 0
    return Math.min((selectedMedicine.stock / (selectedMedicine.minStock * 3)) * 100, 100)
  }, [selectedMedicine])

  const incrementQty = () => setReorderQty(prev => prev + 10)
  const decrementQty = () => setReorderQty(prev => Math.max(1, prev - 10))

  const handleSubmit = async () => {
    if (!medicineId) {
      toast.error(isAr ? 'يرجى اختيار الدواء' : 'Please select a medicine')
      return
    }
    if (!supplier.trim()) {
      toast.error(isAr ? 'يرجى إدخال اسم المورد' : 'Please enter supplier name')
      return
    }
    if (!priority) {
      toast.error(isAr ? 'يرجى اختيار الأولوية' : 'Please select priority')
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch('/api/pharmacy/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineId,
          reorderQty,
          supplier,
          priority,
          deliveryDate: deliveryDate || null,
          notes,
          unitCost: selectedMedicine?.price || 0,
          totalCost: costEstimate,
        }),
      })
      if (response.ok) {
        toast.success(isAr ? 'تم تقديم طلب إعادة التوريد بنجاح' : 'Reorder submitted successfully', {
          description: `${selectedMedicine?.name || ''} × ${reorderQty} · $${costEstimate.toFixed(2)}`,
        })
        resetForm()
        onOpenChange(false)
      } else {
        toast.error(isAr ? 'فشل تقديم الطلب' : 'Failed to submit reorder')
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال' : 'Connection error')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setMedicineId('')
    setReorderQty(50)
    setSupplier('')
    setPriority('')
    setDeliveryDate('')
    setNotes('')
  }

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'normal': return 'bg-emerald-500/10 text-emerald-600'
      case 'urgent': return 'bg-amber-500/10 text-amber-600'
      case 'critical': return 'bg-rose-500/10 text-rose-600'
      default: return ''
    }
  }

  const getPriorityLabel = (p: string) => {
    switch (p) {
      case 'normal': return isAr ? 'عادي' : 'Normal'
      case 'urgent': return isAr ? 'عاجل' : 'Urgent'
      case 'critical': return isAr ? 'حرج' : 'Critical'
      default: return ''
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v) }}>
      <DialogContent className="max-w-lg p-0 max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#038387] to-[#038387]/80 px-6 py-4 rounded-t-lg">
          <DialogHeader>
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {isAr ? 'إعادة طلب دواء' : 'Reorder Medicine'}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isAr ? 'طلب إعادة توريد للأدوية' : 'Submit a reorder request for medicines'}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-4 space-y-5 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Medicine Selection */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'الدواء *' : 'Medicine *'}</Label>
            <Select value={medicineId} onValueChange={(v) => { setMedicineId(v); const med = mockMedicines.find(m => m.id === v); if (med && !supplier) setSupplier(med.supplier) }}>
              <SelectTrigger className="h-10">
                <SelectValue placeholder={isAr ? 'اختر الدواء...' : 'Select medicine...'} />
              </SelectTrigger>
              <SelectContent>
                {mockMedicines.map(m => (
                  <SelectItem key={m.id} value={m.id}>
                    <span className="flex items-center gap-2">
                      <span>{m.name}</span>
                      <span className="text-muted-foreground text-xs">({m.strength})</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Current Stock Display */}
          {selectedMedicine && (
            <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#038387]" />
                  <span className="text-sm font-semibold">{isAr ? 'حالة المخزون الحالي' : 'Current Stock Level'}</span>
                </div>
                {selectedMedicine.status === 'low-stock' && (
                  <Badge className="text-[10px] bg-amber-500/10 text-amber-600">
                    {isAr ? 'مخزون منخفض' : 'Low Stock'}
                  </Badge>
                )}
                {selectedMedicine.status === 'out-of-stock' && (
                  <Badge className="text-[10px] bg-rose-500/10 text-rose-600">
                    {isAr ? 'نفد المخزون' : 'Out of Stock'}
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">{isAr ? 'المخزون الحالي' : 'Current Stock'}</p>
                  <p className={`text-2xl font-bold ${selectedMedicine.stock <= selectedMedicine.minStock ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {selectedMedicine.stock.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{isAr ? 'الحد الأدنى' : 'Minimum Level'}</p>
                  <p className="text-2xl font-bold text-amber-600">{selectedMedicine.minStock.toLocaleString()}</p>
                </div>
              </div>
              <Progress value={stockPercent} className="h-2" />
              {selectedMedicine.stock <= selectedMedicine.minStock && (
                <div className="flex items-center gap-1.5 text-amber-600 text-xs">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    {selectedMedicine.stock === 0
                      ? (isAr ? 'هذا الدواء نفد من المخزون بالكامل' : 'This medicine is completely out of stock')
                      : (isAr ? 'المخزون أقل من الحد الأدنى، يلزم إعادة طلب' : 'Stock is below minimum level, reorder required')
                    }
                  </span>
                </div>
              )}
              <div className="text-xs text-muted-foreground grid grid-cols-3 gap-2">
                <span>{isAr ? 'السعر:' : 'Price:'} <span className="font-medium">${selectedMedicine.price}</span></span>
                <span>{isAr ? 'المورد:' : 'Supplier:'} <span className="font-medium">{selectedMedicine.supplier}</span></span>
                <span>{isAr ? 'الانتهاء:' : 'Expiry:'} <span className="font-medium">{selectedMedicine.expiryDate}</span></span>
              </div>
            </div>
          )}

          <Separator />

          {/* Reorder Quantity */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'كمية إعادة الطلب *' : 'Reorder Quantity *'}</Label>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={decrementQty} disabled={reorderQty <= 1}>
                <Minus className="w-4 h-4" />
              </Button>
              <Input
                type="number"
                min={1}
                className="h-9 text-center font-semibold text-sm flex-1"
                value={reorderQty}
                onChange={e => setReorderQty(Math.max(1, parseInt(e.target.value) || 1))}
              />
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={incrementQty}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Supplier */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'المورد *' : 'Supplier *'}</Label>
            <Input
              placeholder={isAr ? 'اسم المورد...' : 'Supplier name...'}
              className="h-10 text-sm"
              value={supplier}
              onChange={e => setSupplier(e.target.value)}
            />
          </div>

          {/* Priority & Delivery Date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium">{isAr ? 'الأولوية *' : 'Priority *'}</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder={isAr ? 'اختر الأولوية...' : 'Select priority...'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">{isAr ? 'عادي' : 'Normal'}</SelectItem>
                  <SelectItem value="urgent">{isAr ? 'عاجل' : 'Urgent'}</SelectItem>
                  <SelectItem value="critical">{isAr ? 'حرج' : 'Critical'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium flex items-center gap-1">
                <CalendarDays className="w-3 h-3" />
                {isAr ? 'تاريخ التسليم المتوقع' : 'Est. Delivery Date'}
              </Label>
              <Input
                type="date"
                className="h-10 text-sm"
                value={deliveryDate}
                onChange={e => setDeliveryDate(e.target.value)}
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{isAr ? 'ملاحظات' : 'Notes'}</Label>
            <Textarea
              placeholder={isAr ? 'ملاحظات إضافية...' : 'Additional notes...'}
              rows={2}
              className="text-xs resize-none"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <Separator />

          {/* Cost Estimate */}
          <div className="rounded-lg border bg-[#038387]/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">{isAr ? 'التكلفة المقدرة' : 'Cost Estimate'}</span>
              <span className="text-lg font-bold text-[#038387]">${costEstimate.toFixed(2)}</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {selectedMedicine
                ? `${isAr ? 'تكلفة الوحدة' : 'Unit cost'}: $${selectedMedicine.price} × ${reorderQty} ${isAr ? 'وحدة' : 'units'}`
                : (isAr ? 'اختر دواء لحساب التكلفة' : 'Select a medicine to calculate cost')
              }
            </div>
            {selectedMedicine && (
              <div className="flex items-center gap-2 mt-2">
                {priority && (
                  <Badge className={`text-[10px] ${getPriorityColor(priority)}`}>
                    {getPriorityLabel(priority)}
                  </Badge>
                )}
                {selectedMedicine.stock <= selectedMedicine.minStock && (
                  <Badge className="text-[10px] bg-rose-500/10 text-rose-600">
                    {isAr ? 'مطلوب عاجل' : 'Urgent Restock'}
                  </Badge>
                )}
              </div>
            )}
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
              <ShoppingCart className="w-4 h-4 mr-2" />
            )}
            {submitting ? (isAr ? 'جارٍ التقديم...' : 'Submitting...') : (isAr ? 'تقديم طلب إعادة التوريد' : 'Submit Reorder')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
