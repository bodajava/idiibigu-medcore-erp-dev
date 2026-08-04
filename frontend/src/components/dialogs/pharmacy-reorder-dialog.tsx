'use client'
import { useT } from '@/lib/i18n';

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
import { ShoppingCart, AlertTriangle, Info } from 'lucide-react'
import { useMedications } from '@/hooks/use-financial-clinical-api'

export function PharmacyReorderDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useAppStore()
  const t = useT()
  const isAr = language === 'ar'
  const [medicineId, setMedicineId] = useState('')
  const [reorderQty, setReorderQty] = useState(50)
  const [supplier, setSupplier] = useState('')
  const [priority, setPriority] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [notes, setNotes] = useState('')

  const { data: realMedications = [] } = useMedications()
  const selectedMedicine = useMemo(() => realMedications.find(m => m.uuid === medicineId), [realMedications, medicineId])

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'normal': return 'bg-emerald-500/10 text-emerald-600'
      case 'urgent': return 'bg-amber-500/10 text-amber-600'
      case 'critical': return 'bg-rose-500/10 text-rose-600'
      default: return 'bg-slate-500/10 text-slate-600'
    }
  }

  const getPriorityLabel = (p: string) => {
    switch (p) {
      case 'normal': return t('pharmacy-reorder.Normal')
      case 'urgent': return t('pharmacy-reorder.Urgent')
      case 'critical': return t('pharmacy-reorder.Critical')
      default: return ''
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

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v) }}>
      <DialogContent className="max-w-lg p-0 max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#038387] to-[#038387]/80 px-6 py-4 rounded-t-lg">
          <DialogHeader>
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {t('pharmacy-reorder.ReorderMedicine')}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {t('pharmacy-reorder.SubmitAReorderReques')}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-4 space-y-5 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Not-integrated notice */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
                {t('pharmacy-reorder.ReorderSubmissionNot')}
              </p>
              <p className="text-[10px] text-amber-700 dark:text-amber-300">
                {t('pharmacy-reorder.ThereIsNoBackendEndp')}
              </p>
            </div>
          </div>

          {/* Medicine Selection */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{t('pharmacy-reorder.Medicine')}</Label>
            <Select value={medicineId} onValueChange={(v) => setMedicineId(v)} disabled>
              <SelectTrigger className="h-10">
                <SelectValue placeholder={t('pharmacy-reorder.SelectMedicine')} />
              </SelectTrigger>
              <SelectContent>
                {realMedications.map(m => (
                  <SelectItem key={m.uuid} value={m.uuid}>
                    <span className="flex items-center gap-2">
                      <span>{m.generic_name}</span>
                      <span className="text-muted-foreground text-xs">({m.sku})</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Current Stock Display (real data only) */}
          {selectedMedicine && (
            <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#038387]" />
                  <span className="text-sm font-semibold">{t('pharmacy-reorder.MedicineDetails')}</span>
                </div>
                {selectedMedicine.status && (
                  <Badge variant="secondary" className="text-[10px]">
                    {selectedMedicine.status}
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground">{t('pharmacy-reorder.Generic')}:</span>
                  <span className="font-medium ml-1">{selectedMedicine.generic_name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('pharmacy-reorder.Form')}:</span>
                  <span className="font-medium ml-1">{selectedMedicine.dosage_form}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('pharmacy-reorder.Strength')}:</span>
                  <span className="font-medium ml-1">{selectedMedicine.strength}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('pharmacy-reorder.Unit')}:</span>
                  <span className="font-medium ml-1">{selectedMedicine.unit || '—'}</span>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground">
                {t('pharmacy-reorder.StockLevelsAreManage')}
              </p>
            </div>
          )}

          <Separator />

          {/* Reorder Quantity */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{t('pharmacy-reorder.ReorderQuantity')}</Label>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setReorderQty(Math.max(1, reorderQty - 10))} disabled>
                <span className="sr-only">-</span>−
              </Button>
              <Input
                type="number"
                min={1}
                className="h-9 text-center font-semibold text-sm flex-1"
                value={reorderQty}
                onChange={e => setReorderQty(Math.max(1, parseInt(e.target.value) || 1))}
                disabled
              />
              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setReorderQty(reorderQty + 10)} disabled>
                <span className="sr-only">+</span>+
              </Button>
            </div>
          </div>

          {/* Supplier */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{t('pharmacy-reorder.Supplier')}</Label>
            <Input
              placeholder={t('pharmacy-reorder.SupplierName')}
              className="h-10 text-sm"
              value={supplier}
              onChange={e => setSupplier(e.target.value)}
              disabled
            />
          </div>

          {/* Priority & Delivery Date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium">{t('pharmacy-reorder.Priority')}</Label>
              <Select value={priority} onValueChange={setPriority} disabled>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder={t('pharmacy-reorder.SelectPriority')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">{t('pharmacy-reorder.Normal')}</SelectItem>
                  <SelectItem value="urgent">{t('pharmacy-reorder.Urgent')}</SelectItem>
                  <SelectItem value="critical">{t('pharmacy-reorder.Critical')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium flex items-center gap-1">
                <span>📅</span>
                {t('pharmacy-reorder.EstDeliveryDate')}
              </Label>
              <Input
                type="date"
                className="h-10 text-sm"
                value={deliveryDate}
                onChange={e => setDeliveryDate(e.target.value)}
                disabled
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">{t('pharmacy-reorder.Notes')}</Label>
            <Textarea
              placeholder={t('pharmacy-reorder.AdditionalNotes')}
              rows={2}
              className="text-xs resize-none"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              disabled
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 pb-4 pt-2 border-t">
          <Button variant="outline" onClick={() => { resetForm(); onOpenChange(false) }} className="text-sm">
            {t('pharmacy-reorder.Cancel')}
          </Button>
          <Button
            className="text-sm bg-[#038387]/40 cursor-not-allowed text-white"
            disabled
            onClick={() => {
              if (priority) {
                // badge display only; submission is intentionally disabled (no backend endpoint)
              }
            }}
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            {t('pharmacy-reorder.SubmissionDisabled')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
