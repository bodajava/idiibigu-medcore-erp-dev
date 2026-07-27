'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Pill, Package, AlertTriangle, CheckCircle2, Plus, Search,
  ShoppingCart, PackageOpen, Clock, RotateCcw, BarChart3,
  ArrowUpRight, ClipboardCheck, PackageSearch, HandHelping
} from 'lucide-react'
import { mockMedicines } from '@/lib/mock-data'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'

function getStockLevel(stock: number, minStock: number): { percent: number; color: string; barColor: string; label: string; labelAr: string } {
  const percent = Math.min((stock / (minStock * 3)) * 100, 100)
  if (stock === 0) return { percent: 0, color: 'text-rose-600', barColor: 'bg-rose-500', label: 'Out of Stock', labelAr: 'نفد المخزون' }
  if (stock <= minStock) return { percent, color: 'text-amber-600', barColor: 'bg-amber-500', label: 'Low Stock', labelAr: 'مخزون منخفض' }
  return { percent, color: 'text-emerald-600', barColor: 'bg-emerald-500', label: 'In Stock', labelAr: 'متوفر' }
}

function getStockBarColor(stock: number): string {
  if (stock < 50) return 'bg-rose-500'
  if (stock <= 100) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function getStockTextColor(stock: number): string {
  if (stock < 50) return 'text-rose-600'
  if (stock <= 100) return 'text-amber-600'
  return 'text-emerald-600'
}

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    'in-stock': 'bg-emerald-500/10 text-emerald-600',
    'low-stock': 'bg-amber-500/10 text-amber-600',
    'out-of-stock': 'bg-rose-500/10 text-rose-600',
    'expired': 'bg-gray-500/10 text-gray-600',
  }
  return styles[status] || styles['in-stock']
}

function getStatusLabel(status: string, isAr: boolean) {
  const labels: Record<string, { en: string; ar: string }> = {
    'in-stock': { en: 'In Stock', ar: 'متوفر' },
    'low-stock': { en: 'Low Stock', ar: 'منخفض' },
    'out-of-stock': { en: 'Out of Stock', ar: 'نفد' },
    'expired': { en: 'Expired', ar: 'منتهي' },
  }
  const entry = labels[status]
  return entry ? (isAr ? entry.ar : entry.en) : status
}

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

export function PharmacyPage() {
  const { language, openReorderDialog } = useAppStore()
  const isAr = language === 'ar'
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const filters = [
    { key: 'all', label: 'All', labelAr: 'الكل' },
    { key: 'in-stock', label: 'In Stock', labelAr: 'متوفر' },
    { key: 'low-stock', label: 'Low Stock', labelAr: 'منخفض' },
    { key: 'out-of-stock', label: 'Out of Stock', labelAr: 'نفد' },
  ]

  const filteredMedicines = mockMedicines.filter(m => {
    const matchesFilter = activeFilter === 'all' || m.status === activeFilter
    const matchesSearch = searchQuery === '' ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const inStock = mockMedicines.filter(m => m.status === 'in-stock').length
  const lowStock = mockMedicines.filter(m => m.status === 'low-stock').length
  const outOfStock = mockMedicines.filter(m => m.status === 'out-of-stock').length
  const totalValue = mockMedicines.reduce((sum, m) => sum + (m.stock * m.price), 0)

  // Expiring within 3 months
  const expiringMedicines = useMemo(() => {
    const now = new Date()
    return mockMedicines.filter(m => {
      const exp = new Date(m.expiryDate + '-01')
      const diff = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      return diff > 0 && diff < 90
    }).sort((a, b) => {
      return new Date(a.expiryDate + '-01').getTime() - new Date(b.expiryDate + '-01').getTime()
    })
  }, [])

  // Reorder alert medicines
  const reorderAlertMedicines = useMemo(() => {
    return mockMedicines.filter(m => m.stock <= m.minStock && m.status !== 'expired').sort((a, b) => a.stock - b.stock)
  }, [])

  // Monthly dispensed (mock)
  const monthlyDispensed = 1847

  // Top selling medicines (mock data based on stock usage)
  const topSelling = useMemo(() => {
    return [
      { name: 'Paracetamol 500mg', sold: 4200, total: 5000, category: isAr ? 'مسكن' : 'Analgesic' },
      { name: 'Metformin 500mg', sold: 3100, total: 4500, category: isAr ? 'مضاد سكري' : 'Antidiabetic' },
      { name: 'Aspirin 81mg', sold: 2800, total: 3500, category: isAr ? 'مضاد صفيح' : 'Antiplatelet' },
      { name: 'Omeprazole 20mg', sold: 2600, total: 3200, category: isAr ? 'مثبط مضخة' : 'PPI' },
      { name: 'Lisinopril 10mg', sold: 2100, total: 2800, category: isAr ? 'مثبط ACE' : 'ACE Inhibitor' },
    ]
  }, [isAr])

  // KPI cards data
  const kpiCards = [
    {
      label: isAr ? 'إجمالي الأدوية' : 'Total Medicines',
      value: mockMedicines.length,
      icon: Pill,
      color: 'text-[#038387]',
      bg: 'bg-[#038387]/10',
      change: '+3',
      changeType: 'up' as const,
    },
    {
      label: isAr ? 'تنبيه مخزون منخفض' : 'Low Stock Alert',
      value: lowStock,
      icon: AlertTriangle,
      color: 'text-amber-600',
      bg: 'bg-amber-500/10',
      change: lowStock > 0 ? `+${lowStock}` : '0',
      changeType: 'down' as const,
    },
    {
      label: isAr ? 'تنتهي قريباً' : 'Expiring Soon',
      value: expiringMedicines.length,
      icon: Clock,
      color: 'text-rose-600',
      bg: 'bg-rose-500/10',
      change: expiringMedicines.length > 0 ? `+${expiringMedicines.length}` : '0',
      changeType: 'down' as const,
    },
    {
      label: isAr ? 'مصروف شهرياً' : 'Monthly Dispensed',
      value: monthlyDispensed.toLocaleString(),
      icon: PackageOpen,
      color: 'text-violet-600',
      bg: 'bg-violet-500/10',
      change: '+5.8%',
      changeType: 'up' as const,
    },
  ]

  const stockAlerts = [
    { name: 'Amoxicillin 500mg', category: 'Antibiotic', categoryAr: 'مضاد حيوي', currentStock: 15, minStock: 50, expiry: '2026-08-15' },
    { name: 'Ibuprofen 400mg', category: 'Analgesic', categoryAr: 'مسكن', currentStock: 8, minStock: 30, expiry: '2026-09-20' },
    { name: 'Metformin 850mg', category: 'Antidiabetic', categoryAr: 'مضاد سكري', currentStock: 22, minStock: 40, expiry: '2026-07-30' },
    { name: 'Omeprazole 20mg', category: 'Antacid', categoryAr: 'مضاد حموضة', currentStock: 5, minStock: 25, expiry: '2026-10-05' },
    { name: 'Lisinopril 10mg', category: 'Antihypertensive', categoryAr: 'خافض ضغط', currentStock: 18, minStock: 35, expiry: '2026-08-28' },
    { name: 'Atorvastatin 20mg', category: 'Statins', categoryAr: 'ستاتين', currentStock: 3, minStock: 20, expiry: '2026-11-12' },
  ]
  const lowStockItems = stockAlerts.filter(i => i.currentStock <= i.minStock)
  const expiringSoonItems = stockAlerts.filter(i => {
    const exp = new Date(i.expiry)
    const now = new Date()
    const diffDays = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    return diffDays < 60
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">{isAr ? 'الصيدلية' : 'Pharmacy'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? 'إدارة المخزون والأدوية' : 'Drug inventory & dispensing management'}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm">
            <ShoppingCart className="w-4 h-4 mr-2" />
            {isAr ? 'طلب شراء' : 'Purchase Order'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-amber-300 text-amber-700 hover:bg-amber-50"
            onClick={openReorderDialog}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            {isAr ? 'إعادة طلب' : 'Reorder'}
          </Button>
          <Button className="bg-[#038387] hover:bg-[#038387]/90 text-white" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            {isAr ? 'إضافة دواء' : 'Add Medicine'}
          </Button>
        </div>
      </div>

      {/* KPI Cards - Enhanced with change indicators */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          const isAlertCard = kpi.label.includes(isAr ? 'تنبيه' : 'Alert') || kpi.label.includes(isAr ? 'تنتهي' : 'Expiring')
          const isGood = !isAlertCard || kpi.value === 0
          return (
            <motion.div key={kpi.label} variants={itemVariants}>
              <Card className="medical-card kpi-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">{kpi.label}</p>
                      <p className="text-xl font-bold mt-1 tabular-nums">{kpi.value}</p>
                      <div className={`flex items-center gap-0.5 mt-1.5 text-[11px] font-medium ${
                        isGood ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {isGood ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        <span>{isGood && isAlertCard ? (isAr ? 'جيد' : 'Good') : kpi.change}</span>
                        <span className="text-muted-foreground font-normal">{isAr ? 'هذا الشهر' : 'this month'}</span>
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

      {/* Quick Actions + Reorder Alert Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <Card className="medical-card h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{isAr ? 'إجراءات سريعة' : 'Quick Actions'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'عمليات شائعة' : 'Common operations'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Button
                className="w-full justify-start gap-3 bg-[#038387] hover:bg-[#038387]/90 text-white h-11 btn-hover-glow"
              >
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <HandHelping className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">{isAr ? 'صرف دواء' : 'Dispense Medicine'}</p>
                  <p className="text-[10px] opacity-80">{isAr ? 'صرف وصفة طبية' : 'Fill a prescription'}</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-11 hover:border-amber-300 hover:bg-amber-50"
                onClick={openReorderDialog}
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <RotateCcw className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">{isAr ? 'إعادة طلب مخزون' : 'Reorder Stock'}</p>
                  <p className="text-[10px] text-muted-foreground">{isAr ? 'طلب أدوية جديدة' : 'Order new supplies'}</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-11 hover:border-[#038387]/40 hover:bg-[#038387]/5"
              >
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                  <ClipboardCheck className="w-4 h-4 text-violet-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">{isAr ? 'جرد المخزون' : 'Inventory Check'}</p>
                  <p className="text-[10px] text-muted-foreground">{isAr ? 'مراجعة المخزون الفعلي' : 'Review physical stock'}</p>
                </div>
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Reorder Alert Section */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <Card className={`medical-card h-full ${reorderAlertMedicines.length > 0 ? 'border-amber-200 dark:border-amber-800/40' : ''}`}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${reorderAlertMedicines.length > 0 ? 'bg-amber-500/10' : 'bg-emerald-500/10'}`}>
                    {reorderAlertMedicines.length > 0 ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-sm">{isAr ? 'تنبيه إعادة الطلب' : 'Reorder Alert'}</CardTitle>
                    <CardDescription className="text-xs">{isAr ? 'أدوية تحت الحد الأدنى' : 'Medicines below minimum stock'}</CardDescription>
                  </div>
                </div>
                {reorderAlertMedicines.length > 0 && (
                  <Badge className="text-[10px] bg-amber-500/10 text-amber-600 badge-critical">
                    {reorderAlertMedicines.length} {isAr ? 'دواء' : 'items'}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {reorderAlertMedicines.length === 0 ? (
                <div className="text-center py-6 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p>{isAr ? 'جميع الأدوية فوق الحد الأدنى' : 'All medicines above minimum stock'}</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto scroll-fade-bottom">
                  {reorderAlertMedicines.map((med, i) => (
                    <motion.div
                      key={med.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-lg border bg-amber-50/50 dark:bg-amber-950/10 hover:bg-amber-50 dark:hover:bg-amber-950/20 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          med.stock === 0 ? 'bg-rose-500/10' : 'bg-amber-500/10'
                        }`}>
                          <Package className={`w-4 h-4 ${med.stock === 0 ? 'text-rose-600' : 'text-amber-600'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{med.name}</p>
                          <p className="text-[10px] text-muted-foreground">{med.category} · {med.strength}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <p className={`text-sm font-bold tabular-nums ${getStockTextColor(med.stock)}`}>
                            {med.stock}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            / {med.minStock} {isAr ? 'حد أدنى' : 'min'}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs border-amber-300 text-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                          onClick={(e) => { e.stopPropagation(); openReorderDialog() }}
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          {isAr ? 'طلب' : 'Order'}
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Low Stock Banner */}
      {lowStock > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800 dark:text-amber-200 flex-1">
            {isAr ? `${lowStock} أدوية تحتاج إعادة طلب` : `${lowStock} medicines below minimum stock level`}
          </p>
          <Button variant="outline" size="sm" className="h-7 text-xs border-amber-300 text-amber-700" onClick={openReorderDialog}>
            {isAr ? 'إعادة طلب' : 'Reorder Now'}
          </Button>
        </motion.div>
      )}

      {/* Two-column layout for mid sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiry Tracking */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card className="medical-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-rose-600" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{isAr ? 'تتبع انتهاء الصلاحية' : 'Expiry Tracking'}</CardTitle>
                    <CardDescription className="text-xs">{isAr ? 'أدوية تنتهي خلال 3 أشهر' : 'Medicines expiring within 3 months'}</CardDescription>
                  </div>
                </div>
                <Badge className={`text-[10px] ${expiringMedicines.length > 0 ? 'bg-rose-500/10 text-rose-600 badge-critical' : 'bg-emerald-500/10 text-emerald-600'}`}>
                  {expiringMedicines.length} {isAr ? 'أدوية' : 'items'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {expiringMedicines.length === 0 ? (
                <div className="text-center py-6 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p>{isAr ? 'لا توجد أدوية تنتهي قريباً' : 'No medicines expiring soon'}</p>
                </div>
              ) : (
                expiringMedicines.map((med, i) => {
                  const now = new Date()
                  const exp = new Date(med.expiryDate + '-01')
                  const daysLeft = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
                  const urgency = daysLeft < 30 ? 'critical' : daysLeft < 60 ? 'warning' : 'caution'
                  return (
                    <motion.div
                      key={med.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-lg border bg-muted/20"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{med.name}</p>
                          {urgency === 'critical' && (
                            <Badge className="text-[10px] bg-rose-500/10 text-rose-600 badge-critical">{isAr ? 'حرج' : 'Critical'}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {med.batchNo} · {med.stock.toLocaleString()} {isAr ? 'وحدة' : 'units'}
                        </p>
                      </div>
                      <div className="text-right shrink-0 ml-3">
                        <p className={`text-sm font-semibold ${urgency === 'critical' ? 'text-rose-600' : urgency === 'warning' ? 'text-amber-600' : 'text-yellow-600'}`}>
                          {med.expiryDate}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {daysLeft} {isAr ? 'يوم متبقي' : 'days left'}
                        </p>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Selling Medicines */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="medical-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-[#038387]" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{isAr ? 'الأكثر مبيعاً' : 'Top Selling Medicines'}</CardTitle>
                    <CardDescription className="text-xs">{isAr ? 'الأدوية الأكثر طلباً هذا الشهر' : 'Most requested medicines this month'}</CardDescription>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {topSelling.map((item, i) => {
                const percent = Math.round((item.sold / item.total) * 100)
                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">{i + 1}</span>
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-[10px] text-muted-foreground">{item.category}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#038387] tabular-nums">{item.sold.toLocaleString()} {isAr ? 'وحدة' : 'units'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={percent} className="h-2 flex-1" />
                      <span className="text-[10px] text-muted-foreground w-8 text-right tabular-nums">{percent}%</span>
                    </div>
                  </motion.div>
                )
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters with Animated Underline */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
      >
        <div className="relative flex items-center gap-1">
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={`relative px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
                activeFilter === f.key
                  ? 'text-[#038387]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              {isAr ? f.labelAr : f.label}
              {f.key !== 'all' && (
                <span className="ml-1 opacity-60">({mockMedicines.filter(m => m.status === f.key).length})</span>
              )}
              <AnimatePresence>
                {activeFilter === f.key && (
                  <motion.div
                    layoutId="pharmacy-filter-underline"
                    className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#038387] rounded-full"
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0, scaleX: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder={isAr ? 'بحث بالاسم أو الفئة...' : 'Search by name or category...'}
            className="pl-10 h-9 text-sm input-focus-glow" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </motion.div>

      {/* Medicine Table - Enhanced with color-coded stock indicators */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full text-sm table-medical-enhanced">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs">{isAr ? 'الدواء' : 'Medicine'}</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs hidden md:table-cell">{isAr ? 'الفئة' : 'Category'}</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden md:table-cell">{isAr ? 'الشكل' : 'Form'}</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs">{isAr ? 'المخزون' : 'Stock Level'}</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'مستوى إعادة الطلب' : 'Reorder Level'}</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'السعر' : 'Price'}</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'الانتهاء' : 'Expiry'}</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs">{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence mode="popLayout">
                    {filteredMedicines.map((med, index) => {
                      const stockLevel = getStockLevel(med.stock, med.minStock)
                      const needsReorder = med.stock <= med.minStock
                      const stockBarColor = getStockBarColor(med.stock)
                      const stockTextColor = getStockTextColor(med.stock)
                      const stockPercent = Math.min((med.stock / (med.minStock * 3)) * 100, 100)
                      return (
                      <motion.tr
                        key={med.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className={`border-b table-row-hover cursor-pointer ${needsReorder ? 'bg-amber-50/50 dark:bg-amber-950/10' : ''}`}
                      >
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-sm">{med.name}</p>
                            <p className="text-xs text-muted-foreground">{med.genericName} · {med.strength}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell">
                          <Badge variant="secondary" className="text-[10px]">{med.category}</Badge>
                        </td>
                        <td className="py-3 px-4 text-center hidden md:table-cell text-xs text-muted-foreground">{med.dosageForm}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col items-center gap-1.5">
                            <span className={`text-sm font-bold tabular-nums ${stockTextColor}`}>{med.stock.toLocaleString()}</span>
                            <div className="w-20 h-2 rounded-full bg-muted overflow-hidden">
                              <motion.div
                                className={`h-full rounded-full ${stockBarColor}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${stockPercent}%` }}
                                transition={{ delay: index * 0.03 + 0.3, duration: 0.6, ease: 'easeOut' }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center hidden lg:table-cell">
                          <div className="flex items-center justify-center gap-1">
                            <span className={`text-xs font-medium ${needsReorder ? 'text-rose-600' : 'text-muted-foreground'}`}>
                              {med.minStock.toLocaleString()}
                            </span>
                            {needsReorder && (
                              <AlertTriangle className="w-3 h-3 text-rose-500" />
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center hidden lg:table-cell font-medium tabular-nums">${med.price}</td>
                        <td className="py-3 px-4 text-center hidden lg:table-cell">
                          <span className={`text-xs ${(() => {
                            const now = new Date()
                            const exp = new Date(med.expiryDate + '-01')
                            const daysLeft = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                            if (daysLeft < 30) return 'text-rose-600 font-semibold'
                            if (daysLeft < 90) return 'text-amber-600'
                            return 'text-muted-foreground'
                          })()}`}>
                            {med.expiryDate}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Badge className={`text-[10px] badge-animate ${getStatusBadge(med.status)} ${needsReorder ? 'badge-critical' : ''}`}>
                              {getStatusLabel(med.status, isAr)}
                            </Badge>
                            {needsReorder && med.status !== 'out-of-stock' && (
                              <button
                                onClick={(e) => { e.stopPropagation(); openReorderDialog() }}
                                className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors"
                                title={isAr ? 'إعادة طلب' : 'Reorder'}
                              >
                                <RotateCcw className="w-3 h-3 text-amber-600" />
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                      )
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {filteredMedicines.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <PackageSearch className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">{isAr ? 'لا توجد أدوية' : 'No medicines found'}</p>
          </CardContent>
        </Card>
      )}

      {/* Stock Alerts & Inventory Management */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Package className="w-4 h-4 text-[#038387]" />
                {isAr ? 'تنبيهات المخزون' : 'Stock Alerts'}
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {isAr ? 'أدوية تحتاج إعادة طلب أو تقريب انتهاء الصلاحية' : 'Medicines needing reorder or near expiry'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-0 text-xs">
                {lowStockItems.length} {isAr ? 'منخفض المخزون' : 'Low Stock'}
              </Badge>
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0 text-xs">
                {expiringSoonItems.length} {isAr ? 'تقرب انتهاء الصلاحية' : 'Expiring Soon'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs font-semibold">{isAr ? 'الدواء' : 'Medicine'}</TableHead>
                <TableHead className="text-xs font-semibold hidden md:table-cell">{isAr ? 'الفئة' : 'Category'}</TableHead>
                <TableHead className="text-xs font-semibold">{isAr ? 'المخزون الحالي' : 'Current Stock'}</TableHead>
                <TableHead className="text-xs font-semibold hidden sm:table-cell">{isAr ? 'الحد الأدنى' : 'Min Stock'}</TableHead>
                <TableHead className="text-xs font-semibold hidden md:table-cell">{isAr ? 'الصلاحية' : 'Expiry'}</TableHead>
                <TableHead className="text-xs font-semibold">{isAr ? 'الحالة' : 'Status'}</TableHead>
                <TableHead className="text-xs font-semibold text-end hidden sm:table-cell">{isAr ? 'إجراء' : 'Action'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockAlerts.map((item, idx) => (
                <motion.tr
                  key={item.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-b transition-colors hover:bg-muted/50"
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-[#038387]" />
                      <span className="text-sm font-medium">{item.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell"><span className="text-xs text-muted-foreground">{isAr ? item.categoryAr : item.category}</span></TableCell>
                  <TableCell>
                    <span className={`text-sm font-semibold tabular-nums ${item.currentStock <= item.minStock ? 'text-rose-600' : 'text-amber-600'}`}>
                      {item.currentStock}
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell"><span className="text-xs text-muted-foreground tabular-nums">{item.minStock}</span></TableCell>
                  <TableCell className="hidden md:table-cell"><span className="text-xs">{item.expiry}</span></TableCell>
                  <TableCell>
                    {item.currentStock <= item.minStock ? (
                      <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-0 text-[10px]">
                        {isAr ? 'منخفض' : 'Low'}
                      </Badge>
                    ) : (
                      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0 text-[10px]">
                        {isAr ? 'تنبيه' : 'Alert'}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-end hidden sm:table-cell">
                    <Button variant="ghost" size="sm" className="h-7 text-[10px] gap-1 text-[#038387] hover:text-[#038387] hover:bg-[#038387]/10">
                      <Package className="w-3 h-3" />
                      {isAr ? 'أعد الطلب' : 'Reorder'}
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
