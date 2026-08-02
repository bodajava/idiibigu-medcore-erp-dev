'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Shield, FileText, Search, CheckCircle2, AlertTriangle, Clock, DollarSign,
  Send, CheckCheck, Scale, RotateCcw, Lock, ArrowUpRight, ArrowDownRight,
  Wallet, CalendarDays, Percent
} from 'lucide-react'
import {
  useInsuranceDashboard,
  useInsuranceClaims,
  useInsuranceRemittances,
  useInsuranceClaimAction,
} from '@/hooks/use-financial-clinical-api'
import type { InsuranceClaim } from '@/lib/contracts/financial-clinical'
import { toast } from 'sonner'

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    draft: 'bg-gray-500/10 text-gray-600',
    ready: 'bg-blue-500/10 text-blue-600',
    submitted: 'bg-sky-500/10 text-sky-600',
    acknowledged: 'bg-indigo-500/10 text-indigo-600',
    under_review: 'bg-amber-500/10 text-amber-600',
    accepted: 'bg-emerald-500/10 text-emerald-600',
    partially_accepted: 'bg-teal-500/10 text-teal-600',
    denied: 'bg-rose-500/10 text-rose-600',
    resubmission_required: 'bg-orange-500/10 text-orange-600',
    resubmitted: 'bg-violet-500/10 text-violet-600',
    partially_paid: 'bg-cyan-500/10 text-cyan-600',
    paid: 'bg-emerald-600/10 text-emerald-700',
    closed: 'bg-gray-500/10 text-gray-600',
    cancelled: 'bg-gray-500/10 text-gray-600',
  }
  return styles[status] || styles.draft
}

function getStatusLabel(status: string, isAr: boolean) {
  const labels: Record<string, { en: string; ar: string }> = {
    draft: { en: 'Draft', ar: 'مسودة' },
    ready: { en: 'Ready', ar: 'جاهزة' },
    submitted: { en: 'Submitted', ar: 'مقدمة' },
    acknowledged: { en: 'Acknowledged', ar: 'مؤكدة' },
    under_review: { en: 'Under Review', ar: 'قيد المراجعة' },
    accepted: { en: 'Accepted', ar: 'مقبولة' },
    partially_accepted: { en: 'Partial', ar: 'جزئية' },
    denied: { en: 'Denied', ar: 'مرفوضة' },
    resubmission_required: { en: 'Resubmission', ar: 'إعادة إرسال' },
    resubmitted: { en: 'Resubmitted', ar: 'أعيد إرسالها' },
    partially_paid: { en: 'Partial Payment', ar: 'دفع جزئي' },
    paid: { en: 'Paid', ar: 'مدفوعة' },
    closed: { en: 'Closed', ar: 'مغلقة' },
    cancelled: { en: 'Cancelled', ar: 'ملغاة' },
  }
  return isAr ? labels[status]?.ar : labels[status]?.en || status
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
}

export function InsurancePage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const { data: dashboard } = useInsuranceDashboard()
  const { data: claims = [], isLoading, error } = useInsuranceClaims()
  const { data: remittances = [] } = useInsuranceRemittances()

  const submitClaim = useInsuranceClaimAction('submit')
  const validateClaim = useInsuranceClaimAction('validate')
  const acknowledgeClaim = useInsuranceClaimAction('acknowledge')
  const closeClaim = useInsuranceClaimAction('close')
  const cancelClaim = useInsuranceClaimAction('cancel')

  const filters = [
    { key: 'all', label: 'All', labelAr: 'الكل' },
    { key: 'under_review', label: 'Under Review', labelAr: 'قيد المراجعة' },
    { key: 'submitted', label: 'Submitted', labelAr: 'مقدمة' },
    { key: 'paid', label: 'Paid', labelAr: 'مدفوعة' },
    { key: 'denied', label: 'Denied', labelAr: 'مرفوضة' },
  ]

  const filteredClaims = claims.filter(claim => {
    const matchesFilter = activeFilter === 'all' || claim.status === activeFilter
    const matchesSearch = searchQuery === '' ||
      (claim.patient_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.claim_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (claim.payer_name || '').toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const totalClaimed = claims.reduce((s, c) => s + Number(c.total_claimed || 0), 0)
  const totalApproved = claims.reduce((s, c) => s + Number(c.total_approved || 0), 0)
  const totalDenied = claims.reduce((s, c) => s + Number(c.total_denied || 0), 0)
  const totalPaid = claims.reduce((s, c) => s + Number(c.total_paid || 0), 0)
  const unpaidClaims = claims.filter(c => ['submitted', 'acknowledged', 'under_review', 'accepted', 'partially_accepted'].includes(c.status)).length

  const kpiCards = [
    {
      label: isAr ? 'مطالبات معلقة' : 'Outstanding Claims',
      value: String(dashboard?.outstanding_claims ?? claims.length),
      icon: FileText,
      color: 'text-[#038387]',
      bg: 'bg-[#038387]/10',
      change: `${unpaidClaims}`,
      changeType: 'down' as const,
      changeLabel: isAr ? 'غير مدفوعة' : 'unpaid',
    },
    {
      label: isAr ? 'إجمالي المطالبات' : 'Total Claimed',
      value: `$${totalClaimed.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-amber-600',
      bg: 'bg-amber-500/10',
      change: `${claims.length}`,
      changeType: 'up' as const,
      changeLabel: isAr ? 'مطالبة' : 'claims',
    },
    {
      label: isAr ? 'المبلغ المعتمد' : 'Approved Amount',
      value: `$${totalApproved.toLocaleString()}`,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-500/10',
      change: `${dashboard?.denial_rate ?? 0}%`,
      changeType: 'down' as const,
      changeLabel: isAr ? 'نسبة الرفض' : 'denial rate',
    },
    {
      label: isAr ? 'المدفوع من التأمين' : 'Paid by Insurance',
      value: `$${totalPaid.toLocaleString()}`,
      icon: Wallet,
      color: 'text-violet-600',
      bg: 'bg-violet-500/10',
      change: `${remittances.length}`,
      changeType: 'up' as const,
      changeLabel: isAr ? 'تحصيل' : 'remittances',
    },
  ]

  const handleAction = (action: 'validate' | 'submit' | 'acknowledge' | 'close' | 'cancel', claim: InsuranceClaim) => {
    const hooks = { validate: validateClaim, submit: submitClaim, acknowledge: acknowledgeClaim, close: closeClaim, cancel: cancelClaim }
    const hook = hooks[action]
    if (!hook) return
    hook.mutate({ uuid: claim.uuid })
  }

  const canValidate = (c: InsuranceClaim) => c.status === 'draft'
  const canSubmit = (c: InsuranceClaim) => ['ready', 'resubmitted'].includes(c.status)
  const canAcknowledge = (c: InsuranceClaim) => c.status === 'submitted'
  const canClose = (c: InsuranceClaim) => c.status === 'paid'
  const canCancel = (c: InsuranceClaim) => ['draft', 'ready'].includes(c.status)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">{isAr ? 'التأمين ودورة الإيرادات' : 'Insurance & Revenue Cycle'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? 'إدارة مطالبات التأمين والتحصيلات' : 'Manage insurance claims, remittances, and collections'}</p>
        </div>
        <Badge variant="outline" className="bg-[#038387]/10 text-[#038387] border-[#038387]/30 px-3 py-1.5">
          <Shield className="w-3.5 h-3.5 mr-1.5" />
          {isAr ? 'دورة كاملة متكاملة' : 'Full Revenue Cycle'}
        </Badge>
      </div>

      {/* KPI Summary Cards */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <motion.div key={kpi.label} variants={itemVariants}>
              <Card className="medical-card kpi-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">{kpi.label}</p>
                      <p className="text-xl font-bold mt-1 tabular-nums">{kpi.value}</p>
                      <div className={`flex items-center gap-0.5 mt-1.5 text-[11px] font-medium ${kpi.changeType === 'up' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {kpi.changeType === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        <span>{kpi.change}</span>
                        <span className="text-muted-foreground font-normal">{kpi.changeLabel}</span>
                      </div>
                    </div>
                    <div className={`w-11 h-11 rounded-xl ${kpi.bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-5 h-5 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Aging Summary */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="bg-gradient-to-r from-[#038387]/5 to-transparent border-[#038387]/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-[#038387]/10 flex items-center justify-center shadow-sm">
                <Clock className="w-5 h-5 text-[#038387]" />
              </div>
              <div>
                <p className="text-sm font-semibold">{isAr ? 'تقادم المطالبات' : 'Claim Aging'}</p>
                <p className="text-xs text-muted-foreground">{isAr ? 'توزيع المطالبات حسب عمرها منذ الإرسال' : 'Claims distribution by days since submission'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {[
                { key: 'days_0_30', label: isAr ? '0-30 يوم' : '0-30 days', color: 'text-emerald-600' },
                { key: 'days_31_60', label: isAr ? '31-60 يوم' : '31-60 days', color: 'text-amber-600' },
                { key: 'days_61_90', label: isAr ? '61-90 يوم' : '61-90 days', color: 'text-orange-600' },
                { key: 'days_90_plus', label: isAr ? '+90 يوم' : '90+ days', color: 'text-rose-600' },
              ].map(bucket => (
                <div key={bucket.key}>
                  <p className="text-xs text-muted-foreground">{bucket.label}</p>
                  <p className={`text-2xl font-bold mt-1 tabular-nums ${bucket.color}`}>
                    {dashboard?.aging?.[bucket.key as keyof typeof dashboard.aging] ?? 0}
                  </p>
                </div>
              ))}
            </div>
            {dashboard && Number(dashboard.average_days_to_adjudication) > 0 && (
              <div className="flex items-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
                <Percent className="w-3 h-3 text-[#038387]" />
                {isAr
                  ? `متوسط أيام التسوية: ${dashboard.average_days_to_adjudication} يوم`
                  : `Average days to adjudication: ${dashboard.average_days_to_adjudication}`}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Search & Filters */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={isAr ? 'بحث برقم المطالبة أو المريض أو الشركة...' : 'Search by claim #, patient, or payer...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {filters.map(f => (
              <Button
                key={f.key}
                variant={activeFilter === f.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(f.key)}
                className={activeFilter === f.key ? 'bg-[#038387] hover:bg-[#038387]/90' : ''}
              >
                {isAr ? f.labelAr : f.label}
              </Button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Claims List */}
      <div className="space-y-3">
        {isLoading && (
          <Card className="medical-card">
            <CardContent className="p-8 flex items-center justify-center text-sm text-muted-foreground">
              {isAr ? 'جارٍ تحميل المطالبات...' : 'Loading claims...'}
            </CardContent>
          </Card>
        )}
        {!isLoading && error && (
          <Card className="medical-card border-rose-200 dark:border-rose-800/50">
            <CardContent className="p-6 flex items-center gap-3 text-sm text-rose-600">
              <AlertTriangle className="w-5 h-5" />
              {isAr ? 'تعذر تحميل المطالبات' : 'Failed to load claims'}
            </CardContent>
          </Card>
        )}
        <AnimatePresence mode="popLayout">
          {!isLoading && !error && filteredClaims.map((claim, index) => {
            const isDenied = claim.status === 'denied'
            const isPaid = claim.status === 'paid'
            return (
              <motion.div
                key={claim.uuid}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
                transition={{ delay: index * 0.03, duration: 0.3 }}
              >
                <Card className={`medical-card hover-elevate ${isDenied ? 'border-rose-200 dark:border-rose-800/50' : ''} ${isPaid ? 'border-emerald-200 dark:border-emerald-800/50' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isDenied ? 'bg-rose-500/10' : isPaid ? 'bg-emerald-500/10' : 'bg-[#038387]/10'}`}>
                          {isDenied ? <AlertTriangle className="w-5 h-5 text-rose-600" /> : isPaid ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Shield className="w-5 h-5 text-[#038387]" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold">{claim.claim_number}</h3>
                            <Badge className={`text-[10px] ${getStatusBadge(claim.status)}`}>
                              {getStatusLabel(claim.status, isAr)}
                            </Badge>
                            {claim.version && Number(claim.version) > 1 && (
                              <Badge variant="outline" className="text-[10px] text-violet-600 bg-violet-500/10">
                                v{claim.version}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {claim.patient_name || '—'} · {claim.payer_name || '—'}
                            {claim.invoice_number ? ` · ${claim.invoice_number}` : ''}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <CalendarDays className="w-3 h-3" />
                              {claim.submitted_at ? new Date(claim.submitted_at).toLocaleDateString() : (isAr ? 'لم تُرسل بعد' : 'Not submitted yet')}
                            </span>
                            {claim.total_denied && Number(claim.total_denied) > 0 && (
                              <span className="flex items-center gap-1 text-[10px] text-rose-600">
                                <AlertTriangle className="w-3 h-3" />
                                {isAr ? 'مرفوض' : 'Denied'}: ${Number(claim.total_denied).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 lg:gap-6 shrink-0">
                        <div className="text-right">
                          <p className="text-[10px] text-muted-foreground">{isAr ? 'مطالب' : 'Claimed'}</p>
                          <p className="text-sm font-bold tabular-nums">${Number(claim.total_claimed).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-muted-foreground">{isAr ? 'معتمد' : 'Approved'}</p>
                          <p className={`text-sm font-bold tabular-nums ${Number(claim.total_approved || 0) > 0 ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                            ${Number(claim.total_approved || 0).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-muted-foreground">{isAr ? 'مدفوع' : 'Paid'}</p>
                          <p className={`text-sm font-bold tabular-nums ${Number(claim.total_paid || 0) > 0 ? 'text-violet-600' : 'text-muted-foreground'}`}>
                            ${Number(claim.total_paid || 0).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 lg:ml-2">
                        {canValidate(claim) && (
                          <Button variant="outline" size="sm" onClick={() => handleAction('validate', claim)} disabled={validateClaim.isPending}>
                            <CheckCheck className="w-3.5 h-3.5 mr-1.5" />
                            {isAr ? 'تحقق' : 'Validate'}
                          </Button>
                        )}
                        {canSubmit(claim) && (
                          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white" onClick={() => handleAction('submit', claim)} disabled={submitClaim.isPending}>
                            <Send className="w-3.5 h-3.5 mr-1.5" />
                            {isAr ? 'إرسال' : 'Submit'}
                          </Button>
                        )}
                        {canAcknowledge(claim) && (
                          <Button variant="outline" size="sm" onClick={() => handleAction('acknowledge', claim)} disabled={acknowledgeClaim.isPending}>
                            <CheckCheck className="w-3.5 h-3.5 mr-1.5" />
                            {isAr ? 'تأكيد' : 'Acknowledge'}
                          </Button>
                        )}
                        {canClose(claim) && (
                          <Button variant="outline" size="sm" className="text-emerald-600" onClick={() => handleAction('close', claim)} disabled={closeClaim.isPending}>
                            <Lock className="w-3.5 h-3.5 mr-1.5" />
                            {isAr ? 'إغلاق' : 'Close'}
                          </Button>
                        )}
                        {canCancel(claim) && (
                          <Button variant="ghost" size="sm" className="text-rose-600" onClick={() => handleAction('cancel', claim)} disabled={cancelClaim.isPending}>
                            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>
        {!isLoading && !error && filteredClaims.length === 0 && (
          <Card className="medical-card">
            <CardContent className="p-8 flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <Scale className="w-8 h-8 opacity-40" />
              {isAr ? 'لا توجد مطالبات مطابقة' : 'No matching claims'}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Remittances */}
      {remittances.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="medical-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#038387]" />
                {isAr ? 'التحصيلات (Remittances)' : 'Remittances'}
              </CardTitle>
              <CardDescription className="text-xs">{isAr ? 'تحصيلات شركات التأمين' : 'Payments received from insurance payers'}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="divide-y divide-border/60">
                {remittances.slice(0, 5).map(rem => (
                  <div key={rem.uuid} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                        <DollarSign className="w-4 h-4 text-violet-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{rem.remittance_number}</p>
                        <p className="text-xs text-muted-foreground truncate">{rem.payer_name || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <Badge className={`text-[10px] ${getStatusBadge(rem.status)}`}>{getStatusLabel(rem.status, isAr)}</Badge>
                      <p className="text-sm font-bold tabular-nums">${Number(rem.total_amount).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <p className="text-[11px] text-muted-foreground text-center">
        <Shield className="w-3 h-3 inline mr-1 opacity-60" />
        {isAr ? 'بيانات التأمين مقدمة من النظام الخلفي عبر بوابة BFF الآمنة' : 'Insurance data served from the Laravel backend through the secure BFF proxy'}
      </p>
    </div>
  )
}
