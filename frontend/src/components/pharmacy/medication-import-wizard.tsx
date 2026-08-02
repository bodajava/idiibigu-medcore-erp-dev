'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UploadCloud, FileSpreadsheet, MapPin, ClipboardCheck, Loader2,
  PlayCircle, PauseCircle, XCircle, RotateCcw, Download, CheckCircle2,
  AlertTriangle, ArrowRight, ArrowLeft, ChevronRight, ChevronLeft,
} from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell,
} from '@/components/ui/table'
import {
  useUploadImportFile, useImportJob, useSaveImportMapping, useDryRunImport,
  useConfirmImport, usePauseImport, useResumeImport, useCancelImport,
  useImportProgress, useImportErrors, downloadImportErrors,
  type ImportMappingPayload,
} from '@/hooks/use-medication-catalog-api'
import {
  IMPORT_MODE_LABELS, DUPLICATE_POLICY_LABELS, SECTOR_LABELS,
  IMPORT_STATUS_LABELS,
} from '@/lib/contracts/medication-catalog'

const CANONICAL_FIELDS: Array<{ field: string; label: string; labelAr: string; required: boolean }> = [
  { field: 'generic_name', label: 'Generic Name', labelAr: 'الاسم العلمي', required: true },
  { field: 'brand_name', label: 'Brand Name', labelAr: 'الاسم التجاري', required: false },
  { field: 'name_ar', label: 'Arabic Name', labelAr: 'الاسم بالعربية', required: false },
  { field: 'gtin', label: 'GTIN', labelAr: 'الباركود العالمي', required: false },
  { field: 'barcode', label: 'Barcode', labelAr: 'الباركود', required: false },
  { field: 'source_code', label: 'Source Code', labelAr: 'كود المصدر', required: false },
  { field: 'registration_number', label: 'Registration No.', labelAr: 'رقم التسجيل', required: false },
  { field: 'sku', label: 'SKU', labelAr: 'رمز الصنف', required: false },
  { field: 'strength_value', label: 'Strength', labelAr: 'التركيز', required: false },
  { field: 'strength_unit', label: 'Strength Unit', labelAr: 'وحدة التركيز', required: false },
  { field: 'dosage_form', label: 'Dosage Form', labelAr: 'الشكل الصيدلاني', required: false },
  { field: 'manufacturer', label: 'Manufacturer', labelAr: 'الشركة المصنعة', required: false },
  { field: 'atc_code', label: 'ATC Code', labelAr: 'كود ATC', required: false },
]

type Step = 'upload' | 'mapping' | 'dry-run' | 'progress'

interface MedicationImportWizardProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  isAr: boolean
}

export function MedicationImportWizard({ open, onOpenChange, isAr }: MedicationImportWizardProps) {
  const [step, setStep] = useState<Step>('upload')
  const [jobUuid, setJobUuid] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [mode, setMode] = useState<'insert' | 'update' | 'upsert'>('upsert')
  const [policy, setPolicy] = useState<'skip' | 'update' | 'reject'>('skip')
  const [sectors, setSectors] = useState<string[]>(['pharmacy'])
  const [rowStart, setRowStart] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = useUploadImportFile()
  const saveMapping = useSaveImportMapping(jobUuid ?? '')
  const dryRun = useDryRunImport(jobUuid ?? '')
  const confirmImport = useConfirmImport(jobUuid ?? '')
  const pauseImport = usePauseImport(jobUuid ?? '')
  const resumeImport = useResumeImport(jobUuid ?? '')
  const cancelImport = useCancelImport(jobUuid ?? '')
  const queryClient = useQueryClient()
  const { data: job } = useImportJob(jobUuid, 3000)
  const { data: progress } = useImportProgress(jobUuid, 3000)
  const { data: errors = [] } = useImportErrors(jobUuid)

  const t = (en: string, ar: string) => (isAr ? ar : en)

  const headers = useMemo(() => job?.headers ?? [], [job])
  const detected = useMemo(() => job?.detected_columns ?? {}, [job])

  const resolvedMapping = useMemo(() => {
    const merged = { ...detected }
    for (const [field, header] of Object.entries(mapping)) {
      if (header === '') delete merged[field]
      else merged[field] = header
    }
    return merged
  }, [mapping, detected])

  const accepts = ['.csv', '.xlsx']
  const maxSize = 200 * 1024 * 1024

  function handleFile(selected: File | null) {
    if (selected === null) return
    const ext = selected.name.split('.').pop()?.toLowerCase() ?? ''
    if (!accepts.includes(`.${ext}`)) {
      alert(t('Only .csv or .xlsx files are accepted.', 'يُقبل فقط ملفات .csv أو .xlsx'))
      return
    }
    if (selected.size > maxSize) {
      alert(t('File exceeds the 200 MB limit.', 'حجم الملف يتجاوز الحد الأقصى 200 ميجابايت'))
      return
    }
    setFile(selected)
    upload.mutate(selected, {
      onSuccess: (job) => {
        setJobUuid(job.uuid)
        setMapping({ ...job.detected_columns })
        setStep('mapping')
      },
    })
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragActive(false)
    handleFile(e.dataTransfer.files?.[0] ?? null)
  }

  function toggleSector(sector: string) {
    setSectors((prev) => (prev.includes(sector) ? prev.filter((s) => s !== sector) : [...prev, sector]))
  }

  function submitMapping() {
    const payload: ImportMappingPayload = {
      mapping: resolvedMapping,
      mode,
      duplicate_policy: policy,
      sectors,
    }
    if (rowStart !== '' && Number(rowStart) > 1) payload.row_start = Number(rowStart)

    saveMapping.mutate(payload, {
      onSuccess: () => {
        dryRun.mutate(undefined, {
          onSuccess: () => setStep('dry-run'),
        })
      },
    })
  }

  function startDryRun() {
    confirmImport.mutate(undefined, {
      onSuccess: () => setStep('progress'),
    })
  }

  const isUploading = upload.isPending
  const isSaving = saveMapping.isPending
  const isDryRunning = dryRun.isPending
  const isConfirming = confirmImport.isPending
  const status = job?.status ?? ''
  const dryRunSummary = job?.dry_run
  const failed = job?.failure_reason
  const mappedCount = useMemo(() => Object.values(resolvedMapping).filter((v) => v !== '').length, [resolvedMapping])

  useEffect(() => {
    if (['completed', 'completed_with_errors', 'failed', 'cancelled'].includes(status)) {
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'catalog'] })
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'medication-imports'] })
    }
  }, [status, queryClient])

  function renderStep() {
    switch (step) {
      case 'upload':
        return (
          <div
            className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
              dragActive ? 'border-[#038387] bg-[#038387]/5' : 'border-muted'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <input
              ref={inputRef}
              type="file"
              accept={accepts.join(',')}
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
            <UploadCloud className="w-12 h-12 mx-auto text-[#038387]" />
            <h3 className="mt-3 font-semibold">{t('Upload a medications file', 'ارفع ملف الأدوية')}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {t('CSV or XLSX, up to 200 MB and 1,000,000 rows.', 'CSV أو XLSX، حتى 200 ميجابايت ومليون صف')}
            </p>
            {file !== null && !isUploading && (
              <p className="text-sm mt-2 font-medium flex items-center justify-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> {file.name}
              </p>
            )}
            <Button className="mt-4 bg-[#038387] hover:bg-[#038387]/90" onClick={() => inputRef.current?.click()} disabled={isUploading}>
              {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UploadCloud className="w-4 h-4 mr-2" />}
              {isUploading ? t('Uploading…', 'جارِ الرفع…') : t('Choose file', 'اختر ملف')}
            </Button>
          </div>
        )

      case 'mapping':
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>{t('Import mode', 'وضع الاستيراد')}</Label>
                <Select value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(IMPORT_MODE_LABELS).map(([key, labels]) => (
                      <SelectItem key={key} value={key}>{isAr ? labels.ar : labels.en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('Duplicate policy', 'سياسة المكرر')}</Label>
                <Select value={policy} onValueChange={(v) => setPolicy(v as typeof policy)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(DUPLICATE_POLICY_LABELS).map(([key, labels]) => (
                      <SelectItem key={key} value={key}>{isAr ? labels.ar : labels.en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-lg border p-3">
              <Label className="mb-2 block">{t('Sectors (applied to all rows)', 'القطاعات (تُطبق على كل الصفوف)')}</Label>
              <div className="flex flex-wrap gap-4">
                {Object.entries(SECTOR_LABELS).map(([key, labels]) => (
                  <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={sectors.includes(key)} onCheckedChange={() => toggleSector(key)} />
                    {isAr ? labels.ar : labels.en}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label>{t('First data row (skip prefix rows)', 'أول صف بيانات (لتخطي صفوف المقدمة)')}</Label>
              <Input
                type="number"
                min={1}
                value={rowStart}
                onChange={(e) => setRowStart(e.target.value)}
                placeholder={t('Default 2 (after header)', 'الافتراضي 2 (بعد الترويسة)')}
              />
            </div>

            <div className="rounded-lg border overflow-hidden">
              <div className="bg-muted/50 px-3 py-2 text-sm font-medium flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#038387]" />
                {t('Column mapping', 'ربط الأعمدة')}
              </div>
              <div className="max-h-72 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-1/2">{t('Catalog field', 'حقل الكتالوج')}</TableHead>
                      <TableHead>{t('File column', 'عمود الملف')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {CANONICAL_FIELDS.map((field) => (
                      <TableRow key={field.field}>
                        <TableCell>
                          <span className="text-sm">{isAr ? field.labelAr : field.label}</span>
                          {field.required && <span className="text-rose-500 ml-1">*</span>}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={resolvedMapping[field.field] ?? 'none'}
                            onValueChange={(v) => setMapping((prev) => ({ ...prev, [field.field]: v === 'none' ? '' : v }))}
                          >
                            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">{t('— Not mapped —', '— غير مرتبط —')}</SelectItem>
                              {headers.map((header) => (
                                <SelectItem key={header} value={header}>{header}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {detected && Object.keys(detected).length > 0 && (
              <p className="text-xs text-muted-foreground">
                {t('Auto-detected from headers:', 'تم الاكتشاف تلقائياً من الترويسة:')}{' '}
                {Object.entries(detected).map(([field, header]) => `${field} → ${header}`).join(', ')}
              </p>
            )}
          </div>
        )

      case 'dry-run':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <ClipboardCheck className="w-5 h-5 text-[#038387]" />
              {t('Your file was validated in one streaming pass. Review the summary below, then confirm to start processing.', 'تم التحقق من ملفك في تمرير واحد. راجع الملخص ثم أكّد لبدء المعالجة.')}
            </div>

            {dryRunSummary ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: t('Total rows', 'إجمالي الصفوف'), value: dryRunSummary.total_rows, color: 'text-slate-700' },
                  { label: t('New', 'جديد'), value: dryRunSummary.new_rows, color: 'text-emerald-600' },
                  { label: t('Updates', 'تحديثات'), value: dryRunSummary.update_rows, color: 'text-sky-600' },
                  { label: t('Skipped', 'متخطي'), value: dryRunSummary.skipped_rows, color: 'text-amber-600' },
                  { label: t('Duplicates', 'مكرر'), value: dryRunSummary.duplicate_rows, color: 'text-amber-600' },
                  { label: t('Conflicts', 'تعارض'), value: dryRunSummary.conflict_rows, color: 'text-orange-600' },
                  { label: t('Invalid rows', 'صفوف غير صالحة'), value: dryRunSummary.invalid_rows, color: 'text-rose-600' },
                  { label: t('Chunks', 'أجزاء'), value: dryRunSummary.chunks, color: 'text-slate-700' },
                ].map((item) => (
                  <Card key={item.label} className="p-3">
                    <div className={`text-2xl font-extrabold ${item.color}`}>{item.value.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">{item.label}</div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t('Running dry-run…', 'جارِ التحقق…')}
              </div>
            )}

            {job?.status === 'failed' && failed && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 flex gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" /> {failed}
              </div>
            )}
          </div>
        )

      case 'progress':
        return (
          <div className="space-y-4">
            {['queued', 'processing', 'validating'].includes(status) && progress && (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t('Processing', 'جارِ المعالجة')}</span>
                    <span className="font-semibold">{progress.percent.toLocaleString()}%</span>
                  </div>
                  <Progress value={progress.percent} className="h-2" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div><div className="text-xl font-bold">{progress.processed_rows.toLocaleString()}</div><div className="text-xs text-muted-foreground">{t('Processed', 'تمت معالجته')}</div></div>
                  <div><div className="text-xl font-bold text-emerald-600">{progress.inserted_rows.toLocaleString()}</div><div className="text-xs text-muted-foreground">{t('Inserted', 'مُدرج')}</div></div>
                  <div><div className="text-xl font-bold text-sky-600">{progress.updated_rows.toLocaleString()}</div><div className="text-xs text-muted-foreground">{t('Updated', 'مُحدَّث')}</div></div>
                  <div><div className="text-xl font-bold text-amber-600">{progress.skipped_rows.toLocaleString()}</div><div className="text-xs text-muted-foreground">{t('Skipped', 'متخطي')}</div></div>
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('Chunk', 'الجزء')} {progress.current_chunk} / {progress.total_chunks}
                  {progress.rows_per_second !== null ? ` · ${progress.rows_per_second.toLocaleString()} ${t('rows/sec', 'صف/ثانية')}` : ''}
                </p>
              </>
            )}

            {['completed', 'completed_with_errors'].includes(status) && progress && (
              <>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-700 flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <div>
                    <div className="font-semibold">{status === 'completed' ? t('Import completed', 'اكتمل الاستيراد') : t('Import completed with errors', 'اكتمل الاستيراد مع أخطاء')}</div>
                    <div className="text-sm">
                      {t('Processed', 'تمت معالجته')} {progress.processed_rows.toLocaleString()} · {t('inserted', 'مُدرج')} {progress.inserted_rows.toLocaleString()} · {t('updated', 'مُحدَّث')} {progress.updated_rows.toLocaleString()} · {t('skipped', 'متخطي')} {progress.skipped_rows.toLocaleString()}
                    </div>
                  </div>
                </div>

                {errors.length > 0 && (
                  <div className="rounded-lg border overflow-hidden">
                    <div className="bg-muted/50 px-3 py-2 text-sm font-medium flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        {t('Row errors', 'أخطاء الصفوف')} ({errors.length})
                      </span>
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => downloadImportErrors(jobUuid ?? '')}>
                        <Download className="w-3 h-3 mr-1" /> {t('Download CSV', 'تنزيل CSV')}
                      </Button>
                    </div>
                    <div className="max-h-56 overflow-y-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">{t('Row', 'صف')}</TableHead>
                            <TableHead className="w-32">{t('Code', 'الرمز')}</TableHead>
                            <TableHead>{t('Message', 'الرسالة')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {errors.slice(0, 100).map((error) => (
                            <TableRow key={error.id}>
                              <TableCell className="text-sm">{error.row_number}</TableCell>
                              <TableCell><Badge variant="outline" className="text-[10px]">{error.error_code}</Badge></TableCell>
                              <TableCell className="text-sm text-muted-foreground">{error.error_message}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </>
            )}

            {['paused'].includes(status) && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700 flex items-center gap-3">
                <PauseCircle className="w-6 h-6 shrink-0" />
                <span>{t('Import paused.', 'تم إيقاف الاستيراد مؤقتاً.')}</span>
              </div>
            )}

            {['cancelled'].includes(status) && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-slate-600 flex items-center gap-3">
                <XCircle className="w-6 h-6 shrink-0" />
                <span>{t('Import cancelled.', 'تم إلغاء الاستيراد.')}</span>
              </div>
            )}

            {status === 'failed' && failed && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-700 flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <div>
                  <div className="font-semibold">{t('Import failed', 'فشل الاستيراد')}</div>
                  <div className="text-sm">{failed}</div>
                </div>
              </div>
            )}

            {['queued', 'processing'].includes(status) && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => pauseImport.mutate()}>
                  <PauseCircle className="w-4 h-4 mr-1" /> {t('Pause', 'إيقاف مؤقت')}
                </Button>
                <Button variant="outline" size="sm" className="text-rose-600 border-rose-200 hover:bg-rose-50" onClick={() => cancelImport.mutate()}>
                  <XCircle className="w-4 h-4 mr-1" /> {t('Cancel', 'إلغاء')}
                </Button>
              </div>
            )}

            {status === 'paused' && (
              <div className="flex gap-2">
                <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90" onClick={() => resumeImport.mutate()}>
                  <PlayCircle className="w-4 h-4 mr-1" /> {t('Resume', 'استئناف')}
                </Button>
                <Button variant="outline" size="sm" className="text-rose-600 border-rose-200 hover:bg-rose-50" onClick={() => cancelImport.mutate()}>
                  <XCircle className="w-4 h-4 mr-1" /> {t('Cancel', 'إلغاء')}
                </Button>
              </div>
            )}

            {['completed', 'completed_with_errors', 'cancelled', 'failed'].includes(status) && (
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                {t('Close', 'إغلاق')}
              </Button>
            )}
          </div>
        )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#038387]" />
            {t('Medication Import Wizard', 'معالج استيراد الأدوية')}
          </DialogTitle>
          <DialogDescription>
            {t('Upload, map, validate and import medications into the master catalog.', 'ارفع واربط وتحقق واستورد الأدوية إلى الكتالوج الرئيسي.')}
          </DialogDescription>
        </DialogHeader>

        {/* Stepper */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {(['upload', 'mapping', 'dry-run', 'progress'] as Step[]).map((s, idx) => (
            <div key={s} className="flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  step === s ? 'bg-[#038387] text-white' : idx < ['upload', 'mapping', 'dry-run', 'progress'].indexOf(step) ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'
                }`}
              >
                {idx + 1}
              </span>
              <span className={step === s ? 'font-semibold text-foreground' : ''}>
                {s === 'upload' ? t('Upload', 'رفع') : s === 'mapping' ? t('Mapping', 'ربط') : s === 'dry-run' ? t('Dry-run', 'تحقق') : t('Progress', 'تقدم')}
              </span>
              {idx < 3 && <span className="w-4 h-px bg-muted" />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-2">
          {step !== 'upload' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (step === 'mapping') { setStep('upload'); setJobUuid(null); setFile(null) }
                else if (step === 'dry-run') setStep('mapping')
                else if (step === 'progress') setStep('dry-run')
              }}
              disabled={isUploading || isSaving || isConfirming}
            >
              {isAr ? <ChevronRight className="w-4 h-4 ml-2" /> : <ChevronLeft className="w-4 h-4 ml-2" />} {t('Back', 'رجوع')}
            </Button>
          )}
          {step === 'mapping' && (
            <Button className="ml-auto bg-[#038387] hover:bg-[#038387]/90" size="sm" onClick={submitMapping} disabled={isSaving || isDryRunning || mappedCount === 0}>
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MapPin className="w-4 h-4 mr-2" />}
              {t('Validate (dry-run)', 'تحقق (تجربة)')}
              {isAr ? <ChevronLeft className="w-4 h-4 ml-2" /> : <ChevronRight className="w-4 h-4 ml-2" />}
            </Button>
          )}
          {step === 'dry-run' && dryRunSummary && (
            <Button className="ml-auto bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={startDryRun} disabled={isConfirming}>
              {isConfirming ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <PlayCircle className="w-4 h-4 mr-2" />}
              {t('Confirm & Import', 'أكّد واستورد')}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
