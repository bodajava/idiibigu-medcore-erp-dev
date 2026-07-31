'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  DollarSign, CreditCard, Clock, AlertTriangle, CheckCircle2,
  Search, Plus, Download, Eye, Printer, TrendingUp, Shield, CalendarDays, Percent,
  Bell, ArrowUpRight, ArrowDownRight, BarChart3, FileText, ClipboardList
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useInvoices } from '@/hooks/use-financial-clinical-api'
import type { Invoice as InvoiceDTO } from '@/lib/contracts/financial-clinical'
import { exportToCSV } from '@/lib/csv-export'
import { generateInvoicePdf } from '@/lib/pdf-utils'
import { toast } from 'sonner'

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    paid: 'bg-emerald-500/10 text-emerald-600',
    pending: 'bg-amber-500/10 text-amber-600',
    overdue: 'bg-rose-500/10 text-rose-600',
    partial: 'bg-blue-500/10 text-blue-600',
    cancelled: 'bg-gray-500/10 text-gray-600',
  }
  return styles[status] || styles.pending
}

function getStatusLabel(status: string, isAr: boolean) {
  const labels: Record<string, { en: string; ar: string }> = {
    paid: { en: 'Paid', ar: 'مدفوع' },
    pending: { en: 'Pending', ar: 'معلق' },
    overdue: { en: 'Overdue', ar: 'متأخر' },
    partial: { en: 'Partial', ar: 'جزئي' },
    cancelled: { en: 'Cancelled', ar: 'ملغي' },
  }
  return isAr ? labels[status]?.ar : labels[status]?.en || status
}

interface PaymentMethodConfig {
  label: string
  labelAr: string
  color: string
}

const defaultPaymentMethodConfig: PaymentMethodConfig = {
  label: 'Cash',
  labelAr: 'نقدي',
  color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
}

function getPaymentMethodBadge(method: string, isAr: boolean) {
  const config: Record<string, PaymentMethodConfig> = {
    cash: defaultPaymentMethodConfig,
    card: { label: 'Card', labelAr: 'بطاقة', color: 'bg-violet-500/10 text-violet-600 border-violet-200' },
    insurance: { label: 'Insurance', labelAr: 'تأمين', color: 'bg-[#038387]/10 text-[#038387] border-[#038387]/30' },
    installment: { label: 'Installment', labelAr: 'تقسيط', color: 'bg-amber-500/10 text-amber-600 border-amber-200' },
  }
  const selectedConfig = config[method] ?? defaultPaymentMethodConfig
  return (
    <Badge variant="outline" className={`text-[10px] ${selectedConfig.color}`}>
      {isAr ? selectedConfig.labelAr : selectedConfig.label}
    </Badge>
  )
}

// Payment trend data for last 4 weeks (mock)
const paymentTrendData = [
  { week: 'W1', amount: 4200 },
  { week: 'W2', amount: 5800 },
  { week: 'W3', amount: 3900 },
  { week: 'W4', amount: 7100 },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
}

interface BillingCsvRow {
  'Invoice': string
  'Patient': string
  'Amount': number
  'Paid': number
  'Status': string
  'Payment Method': string
  'Date': string
}

export function BillingPage() {
  const { language, setCurrentPage, setSelectedPatientId, openInvoiceDialog } = useAppStore()
  const isAr = language === 'ar'
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const filters = [
    { key: 'all', label: 'All', labelAr: 'الكل' },
    { key: 'paid', label: 'Paid', labelAr: 'مدفوع' },
    { key: 'pending', label: 'Pending', labelAr: 'معلق' },
    { key: 'overdue', label: 'Overdue', labelAr: 'متأخر' },
    { key: 'partial', label: 'Partial', labelAr: 'جزئي' },
  ]

  const { data: invoices = [], isLoading, error } = useInvoices()

  const filteredInvoices = invoices.filter(inv => {
    const matchesFilter = activeFilter === 'all' || inv.status === activeFilter
    const matchesSearch = searchQuery === '' ||
      (inv.patient?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.uuid.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const totalRevenue = invoices.reduce((s, i) => s + Number(i.total_amount || 0), 0)
  const totalPaid = invoices.reduce((s, i) => s + Number(i.paid_amount || 0), 0)
  const totalPending = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + Number(i.balance_amount || 0), 0)
  const totalOverdue = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + Number(i.balance_amount || 0), 0)
  const paidThisMonth = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.paid_amount || 0), 0)
  const collectionRate = totalRevenue > 0 ? ((totalPaid / totalRevenue) * 100).toFixed(1) : '0'

  const handleExport = () => {
    const csvData = filteredInvoices.map(inv => ({
      'Invoice': inv.invoice_number,
      'Patient': inv.patient?.name || '',
      'Amount': inv.total_amount,
      'Paid': inv.paid_amount,
      'Status': inv.status,
      'Payment Method': 'cash',
      'Date': inv.created_at || '',
    }))
    exportToCSV(csvData, [
      { key: 'Invoice', label: 'Invoice #' },
      { key: 'Patient', label: 'Patient Name' },
      { key: 'Amount', label: 'Amount' },
      { key: 'Paid', label: 'Paid' },
      { key: 'Status', label: 'Status' },
      { key: 'Payment Method', label: 'Payment Method' },
      { key: 'Date', label: 'Date' },
    ], 'billing-invoices')
    toast.success(isAr ? 'تم تصدير الفواتير بنجاح' : 'Invoices exported successfully')
  }

  const handleSendReminder = (invId: string, patientName: string) => {
    toast.success(isAr ? `تم إرسال تذكير إلى ${patientName}` : `Reminder sent to ${patientName}`)
  }

  const handlePrintInvoice = async (inv: InvoiceDTO) => {
    try {
      await generateInvoicePdf(inv)
      toast.success(isAr ? 'تم إنشاء ملف PDF للفاتورة' : 'Invoice PDF generated')
    } catch {
      toast.error(isAr ? 'فشل إنشاء ملف PDF' : 'Failed to generate PDF')
    }
  }

  // KPI summary cards data
  const kpiCards = [
    {
      label: isAr ? 'إجمالي الإيرادات' : 'Total Revenue',
      value: `$${totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: 'text-[#038387]',
      bg: 'bg-[#038387]/10',
      change: '+12.5%',
      changeType: 'up' as const,
    },
    {
      label: isAr ? 'فواتير معلقة' : 'Pending Invoices',
      value: `$${totalPending.toLocaleString()}`,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-500/10',
      change: '+3',
      changeType: 'down' as const,
    },
    {
      label: isAr ? 'المدفوع هذا الشهر' : 'Paid This Month',
      value: `$${paidThisMonth.toLocaleString()}`,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-500/10',
      change: '+8.2%',
      changeType: 'up' as const,
    },
    {
      label: isAr ? 'المتأخر السداد' : 'Overdue Amount',
      value: `$${totalOverdue.toLocaleString()}`,
      icon: AlertTriangle,
      color: 'text-rose-600',
      bg: 'bg-rose-500/10',
      change: '-2.1%',
      changeType: 'up' as const,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">{isAr ? 'الفواتير والمدفوعات' : 'Billing & Invoicing'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? 'إدارة الفواتير والتحصيلات' : 'Manage invoices, payments, and collections'}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            {isAr ? 'تصدير CSV' : 'Export CSV'}
          </Button>
          <Button
            className="bg-[#038387] hover:bg-[#038387]/90 text-white"
            size="sm"
            onClick={openInvoiceDialog}
          >
            <Plus className="w-4 h-4 mr-2" />
            {isAr ? 'إنشاء فاتورة' : 'Create Invoice'}
          </Button>
        </div>
      </div>

      {/* KPI Summary Cards - Enhanced with change percentages */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          const isPositiveChange = kpi.changeType === 'up'
          return (
            <motion.div key={kpi.label} variants={itemVariants}>
              <Card className="medical-card kpi-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">{kpi.label}</p>
                      <p className="text-xl font-bold mt-1 tabular-nums">{kpi.value}</p>
                      <div className={`flex items-center gap-0.5 mt-1.5 text-[11px] font-medium ${isPositiveChange ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isPositiveChange ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3" />
                        )}
                        <span>{kpi.change}</span>
                        <span className="text-muted-foreground font-normal">{isAr ? 'من الأسبوع الماضي' : 'vs last week'}</span>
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

      {/* Payment Trend Chart + Quick Actions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Trend Mini Bar Chart */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <Card className="medical-card">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 text-[#038387]" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{isAr ? 'اتجاه المدفوعات' : 'Payment Trend'}</CardTitle>
                    <CardDescription className="text-xs">{isAr ? 'آخر 4 أسابيع' : 'Last 4 weeks'}</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-600">
                  {isAr ? 'ارتفاع' : 'Upward'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paymentTrendData} barCategoryGap="30%">
                    <XAxis
                      dataKey="week"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'oklch(0.5 0.01 200)' }}
                    />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'oklch(1 0 0 / 0.95)',
                        border: '1px solid oklch(0.91 0.005 180)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px oklch(0 0 0 / 0.08)',
                      }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, isAr ? 'المبلغ' : 'Amount']}
                    />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                      {paymentTrendData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={index === 3 ? '#038387' : 'oklch(0.495 0.09 195 / 0.3)'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <Card className="medical-card h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{isAr ? 'إجراءات سريعة' : 'Quick Actions'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'إجراءات شائعة' : 'Common actions'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Button
                className="w-full justify-start gap-3 bg-[#038387] hover:bg-[#038387]/90 text-white h-11 btn-hover-glow"
                onClick={openInvoiceDialog}
              >
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">{isAr ? 'فاتورة جديدة' : 'New Invoice'}</p>
                  <p className="text-[10px] opacity-80">{isAr ? 'إنشاء فاتورة لخدمة' : 'Create invoice for service'}</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-11 hover:border-[#038387]/40 hover:bg-[#038387]/5"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">{isAr ? 'تسجيل دفعة' : 'Record Payment'}</p>
                  <p className="text-[10px] text-muted-foreground">{isAr ? 'تسجيل دفعة مستلمة' : 'Log a received payment'}</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-11 hover:border-[#038387]/40 hover:bg-[#038387]/5"
                onClick={handleExport}
              >
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                  <ClipboardList className="w-4 h-4 text-violet-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">{isAr ? 'تصدير تقرير' : 'Export Report'}</p>
                  <p className="text-[10px] text-muted-foreground">{isAr ? 'تحميل تقرير CSV' : 'Download CSV report'}</p>
                </div>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Collection Summary */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <Card className="bg-gradient-to-r from-[#038387]/5 to-transparent border-[#038387]/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-[#038387]/10 flex items-center justify-center shadow-sm">
                <Percent className="w-5 h-5 text-[#038387]" />
              </div>
              <div>
                <p className="text-sm font-semibold">{isAr ? 'ملخص التحصيلات' : 'Collection Summary'}</p>
                <p className="text-xs text-muted-foreground">{isAr ? 'نظرة عامة على حالة التحصيل' : 'Overview of collection performance'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'نسبة التحصيل' : 'Collection Rate'}</p>
                <p className="text-2xl font-bold text-[#038387] mt-1">{collectionRate}%</p>
                <Progress value={parseFloat(collectionRate)} className="h-1.5 mt-2" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'المبلغ المتحصل' : 'Amount Collected'}</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">${totalPaid.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'الإجمالي المستحق' : 'Total Due'}</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">${(totalRevenue - totalPaid).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'المتأخر السداد' : 'Overdue Total'}</p>
                <p className="text-2xl font-bold text-rose-600 mt-1">${totalOverdue.toLocaleString()}</p>
                <p className="text-[10px] text-rose-500 mt-1">
                  {invoices.filter(i => i.status === 'overdue').length} {isAr ? 'فاتورة متأخرة' : 'overdue invoice(s)'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Status Filter Tabs with Animated Underline */}
      {/* Search & Filters */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={isAr ? 'بحث برقم الفاتورة أو المريض...' : 'Search by invoice # or patient...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <Button
              variant={activeFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveFilter('all')}
              className={activeFilter === 'all' ? 'bg-[#038387] hover:bg-[#038387]/90' : ''}
            >
              {isAr ? 'الكل' : 'All'}
            </Button>
            <Button
              variant={activeFilter === 'paid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveFilter('paid')}
              className={activeFilter === 'paid' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
            >
              {isAr ? 'مدفوعة' : 'Paid'}
            </Button>
            <Button
              variant={activeFilter === 'pending' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveFilter('pending')}
              className={activeFilter === 'pending' ? 'bg-amber-600 hover:bg-amber-700' : ''}
            >
              {isAr ? 'معلقة' : 'Pending'}
            </Button>
            <Button
              variant={activeFilter === 'overdue' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveFilter('overdue')}
              className={activeFilter === 'overdue' ? 'bg-rose-600 hover:bg-rose-700' : ''}
            >
              {isAr ? 'متأخرة' : 'Overdue'}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Invoice List - Enhanced with hover effects */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredInvoices.map((inv, index) => {
            const balance = Number(inv.balance_amount || 0)
            const isOverdue = inv.status === 'overdue'
            const dueDate = new Date(inv.created_at || Date.now())
            dueDate.setDate(dueDate.getDate() + 30)
            return (
              <motion.div
                key={inv.uuid}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
                transition={{ delay: index * 0.03, duration: 0.3 }}
              >
                <Card className={`medical-card cursor-pointer hover-elevate ${isOverdue ? 'border-rose-200 dark:border-rose-800/50' : ''}`}
                  onClick={() => { if (inv.patient?.uuid) { setSelectedPatientId(inv.patient.uuid); setCurrentPage('patient-detail') } }}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-amber-500/10">
                          <DollarSign className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold">{inv.invoice_number}</h3>
                            <Badge className={`text-[10px] ${getStatusBadge(inv.status)} ${isOverdue ? 'badge-critical' : 'badge-animate'}`}>
                              {getStatusLabel(inv.status, isAr)}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{inv.patient?.name || 'Patient'} · {inv.created_at}</p>

                          {/* Payment method badge + due date */}
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            {getPaymentMethodBadge('cash', isAr)}
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <CalendarDays className="w-3 h-3" />
                              {isAr ? 'تاريخ الاستحقاق' : 'Due'}: {dueDate.toISOString().split('T')[0]}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold tabular-nums">${Number(inv.total_amount).toLocaleString()}</p>
                        {balance > 0 && (
                          <p className={`text-xs font-medium ${isOverdue ? 'text-rose-600' : 'text-amber-600'}`}>
                            {isAr ? 'متبقي' : 'Balance'}: ${balance.toLocaleString()}
                          </p>
                        )}
                        {inv.status === 'paid' && (
                          <p className="text-xs text-emerald-600 font-medium">
                            <CheckCircle2 className="w-3 h-3 inline mr-0.5" />
                            {isAr ? 'مدفوع بالكامل' : 'Fully Paid'}
                          </p>
                        )}
                        {inv.status === 'partial' && (
                          <div className="mt-1">
                            <Progress value={(Number(inv.paid_amount) / (Number(inv.total_amount) || 1)) * 100} className="h-1.5 w-16" />
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {((Number(inv.paid_amount) / (Number(inv.total_amount) || 1)) * 100).toFixed(0)}% {isAr ? 'مدفوع' : 'paid'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Items preview */}
                    <div className="mt-3 pt-3 border-t border-border/50">
                      <div className="flex flex-wrap gap-1.5">
                        {(inv.items || []).slice(0, 3).map((item, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {item.description} ×{item.quantity} = ${Number(item.total_amount || 0).toLocaleString()}
                          </span>
                        ))}
                        {(inv.items || []).length > 3 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            +{(inv.items || []).length - 3} {isAr ? 'أكثر' : 'more'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-3 pt-2 flex items-center gap-2 border-t border-border/50">
                      <Button variant="ghost" size="sm" className="h-7 text-xs">
                        <Eye className="w-3 h-3 mr-1" />
                        {isAr ? 'عرض' : 'View'}
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 text-xs"
                        onClick={(e) => { e.stopPropagation(); handlePrintInvoice(inv) }}>
                        <Printer className="w-3 h-3 mr-1" />
                        {isAr ? 'طباعة' : 'Print'}
                      </Button>
                      {isOverdue && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          onClick={(e) => { e.stopPropagation(); handleSendReminder(inv.uuid, inv.patient?.name || 'Patient') }}>
                          <Bell className="w-3 h-3 mr-1" />
                          {isAr ? 'إرسال تذكير' : 'Send Reminder'}
                        </Button>
                      )}
                      {balance > 0 && (
                        <Button size="sm" className="h-7 text-xs ml-auto bg-[#038387] hover:bg-[#038387]/90 text-white">
                          <CreditCard className="w-3 h-3 mr-1" />
                          {isAr ? 'تسجيل دفعة' : 'Record Payment'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Bottom Summary */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="bg-muted/30">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'إجمالي الفواتير' : 'Total Amount'}</p>
                <p className="text-lg font-bold mt-1 tabular-nums">${totalRevenue.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'تم التحصيل' : 'Collected'}</p>
                <p className="text-lg font-bold text-emerald-600 mt-1 tabular-nums">${totalPaid.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'مبلغ متبقي' : 'Outstanding'}</p>
                <p className="text-lg font-bold text-amber-600 mt-1 tabular-nums">${(totalRevenue - totalPaid).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{isAr ? 'نسبة التحصيل' : 'Collection Rate'}</p>
                <p className="text-lg font-bold text-[#038387] mt-1 tabular-nums">{collectionRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
