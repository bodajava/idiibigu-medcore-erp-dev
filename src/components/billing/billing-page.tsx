'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Receipt, DollarSign, CreditCard, Clock, AlertTriangle, CheckCircle2,
  Search, Plus, Download, Eye, Printer, TrendingUp, Shield, CalendarDays, Percent,
  Bell, Send
} from 'lucide-react'
import { mockInvoices } from '@/lib/mock-data'
import { exportToCSV } from '@/lib/csv-export'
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

function getPaymentMethodBadge(method: string, isAr: boolean) {
  const config: Record<string, { label: string; labelAr: string; color: string }> = {
    cash: { label: 'Cash', labelAr: 'نقدي', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
    card: { label: 'Card', labelAr: 'بطاقة', color: 'bg-violet-500/10 text-violet-600 border-violet-200' },
    insurance: { label: 'Insurance', labelAr: 'تأمين', color: 'bg-[#038387]/10 text-[#038387] border-[#038387]/30' },
    installment: { label: 'Installment', labelAr: 'تقسيط', color: 'bg-amber-500/10 text-amber-600 border-amber-200' },
  }
  const c = config[method] || config.cash
  return (
    <Badge variant="outline" className={`text-[10px] ${c.color}`}>
      {isAr ? c.labelAr : c.label}
    </Badge>
  )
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

  const filteredInvoices = mockInvoices.filter(inv => {
    const matchesFilter = activeFilter === 'all' || inv.status === activeFilter
    const matchesSearch = searchQuery === '' ||
      inv.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const totalRevenue = mockInvoices.reduce((s, i) => s + i.amount, 0)
  const totalPaid = mockInvoices.reduce((s, i) => s + i.paid, 0)
  const totalPending = mockInvoices.filter(i => i.status === 'pending').reduce((s, i) => s + i.amount, 0)
  const totalOverdue = mockInvoices.filter(i => i.status === 'overdue').reduce((s, i) => s + i.amount, 0)
  const collectionRate = totalRevenue > 0 ? ((totalPaid / totalRevenue) * 100).toFixed(1) : '0'

  const handleExport = () => {
    const csvData = filteredInvoices.map(inv => ({
      'Invoice': inv.id,
      'Patient': inv.patientName,
      'Amount': inv.amount,
      'Paid': inv.paid,
      'Status': inv.status,
      'Payment Method': inv.paymentMethod,
      'Date': inv.date,
    })) as unknown as Record<string, unknown>[]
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'الفواتير والمدفوعات' : 'Billing & Invoicing'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? 'إدارة الفواتير والتحصيلات' : 'Manage invoices, payments, and collections'}</p>
        </div>
        <div className="flex gap-2">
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: isAr ? 'إجمالي الإيرادات' : 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: TrendingUp, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
          { label: isAr ? 'المدفوع' : 'Collected', value: `$${totalPaid.toLocaleString()}`, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
          { label: isAr ? 'معلق' : 'Pending', value: `$${totalPending.toLocaleString()}`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-500/10' },
          { label: isAr ? 'متأخر' : 'Overdue', value: `$${totalOverdue.toLocaleString()}`, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-500/10' },
          { label: isAr ? 'عدد الفواتير' : 'Total Invoices', value: mockInvoices.length, icon: Receipt, color: 'text-violet-600', bg: 'bg-violet-500/10' },
        ].map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{kpi.label}</p>
                      <p className="text-xl font-bold mt-1">{kpi.value}</p>
                    </div>
                    <div className={`w-11 h-11 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                      <Icon className={`w-4 h-4 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Collection Summary */}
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                {mockInvoices.filter(i => i.status === 'overdue').length} {isAr ? 'فاتورة متأخرة' : 'overdue invoice(s)'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {filters.map(f => (
            <Button key={f.key} variant={activeFilter === f.key ? 'default' : 'outline'} size="sm"
              className={`h-8 text-xs ${activeFilter === f.key ? 'bg-[#038387] hover:bg-[#038387]/90' : ''}`}
              onClick={() => setActiveFilter(f.key)}
            >
              {isAr ? f.labelAr : f.label}
              {f.key !== 'all' && <span className="ml-1 opacity-70">({mockInvoices.filter(i => i.status === f.key).length})</span>}
            </Button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder={isAr ? 'بحث بالاسم أو رقم الفاتورة...' : 'Search by patient or invoice...'}
            className="pl-10 h-9 text-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      {/* Invoice List */}
      <div className="space-y-3">
        {filteredInvoices.map((inv, index) => {
          const balance = inv.amount - inv.paid
          const isOverdue = inv.status === 'overdue'
          const dueDate = new Date(inv.date)
          dueDate.setDate(dueDate.getDate() + 30)
          return (
            <motion.div key={inv.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
              <Card className={`medical-card cursor-pointer ${isOverdue ? 'border-rose-200 dark:border-rose-800/50' : ''}`}
                onClick={() => { setSelectedPatientId(inv.patientId); setCurrentPage('patient-detail') }}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        inv.paymentMethod === 'insurance' ? 'bg-[#038387]/10' : 'bg-amber-500/10'
                      }`}>
                        {inv.paymentMethod === 'insurance' ? (
                          <Shield className="w-6 h-6 text-[#038387]" />
                        ) : (
                          <DollarSign className="w-5 h-5 text-amber-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-semibold">{inv.id}</h3>
                          <Badge className={`text-[10px] ${getStatusBadge(inv.status)}`}>
                            {getStatusLabel(inv.status, isAr)}
                          </Badge>
                          {inv.insuranceProvider && (
                            <Badge variant="outline" className="text-[10px]">{inv.insuranceProvider}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{inv.patientName} · {inv.date}</p>

                        {/* Payment method badge + due date */}
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          {getPaymentMethodBadge(inv.paymentMethod, isAr)}
                          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <CalendarDays className="w-3 h-3" />
                            {isAr ? 'تاريخ الاستحقاق' : 'Due'}: {dueDate.toISOString().split('T')[0]}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold">${inv.amount.toLocaleString()}</p>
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
                          <Progress value={(inv.paid / inv.amount) * 100} className="h-1.5 w-16" />
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {((inv.paid / inv.amount) * 100).toFixed(0)}% {isAr ? 'مدفوع' : 'paid'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Items preview */}
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <div className="flex flex-wrap gap-1.5">
                      {inv.items.slice(0, 3).map((item, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {item.description} ×{item.qty} = ${(item.qty * item.price).toLocaleString()}
                        </span>
                      ))}
                      {inv.items.length > 3 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          +{inv.items.length - 3} {isAr ? 'أكثر' : 'more'}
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
                    <Button variant="ghost" size="sm" className="h-7 text-xs">
                      <Printer className="w-3 h-3 mr-1" />
                      {isAr ? 'طباعة' : 'Print'}
                    </Button>
                    {isOverdue && (
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        onClick={(e) => { e.stopPropagation(); handleSendReminder(inv.id, inv.patientName) }}>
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
      </div>

      {/* Bottom Summary */}
      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground">{isAr ? 'إجمالي الفواتير' : 'Total Amount'}</p>
              <p className="text-lg font-bold mt-1">${totalRevenue.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{isAr ? 'تم التحصيل' : 'Collected'}</p>
              <p className="text-lg font-bold text-emerald-600 mt-1">${totalPaid.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{isAr ? 'مبلغ متبقي' : 'Outstanding'}</p>
              <p className="text-lg font-bold text-amber-600 mt-1">${(totalRevenue - totalPaid).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{isAr ? 'نسبة التحصيل' : 'Collection Rate'}</p>
              <p className="text-lg font-bold text-[#038387] mt-1">{collectionRate}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
