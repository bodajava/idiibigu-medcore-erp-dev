'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Pill, Package, AlertTriangle, CheckCircle2, Plus, Search,
  ShoppingCart, TrendingUp, PackageOpen, Clock, RotateCcw, BarChart3
} from 'lucide-react'
import { mockMedicines } from '@/lib/mock-data'

function getStockLevel(stock: number, minStock: number): { percent: number; color: string; label: string; labelAr: string } {
  const percent = Math.min((stock / (minStock * 3)) * 100, 100)
  if (stock === 0) return { percent: 0, color: 'text-rose-600', label: 'Out of Stock', labelAr: 'نفد المخزون' }
  if (stock <= minStock) return { percent, color: 'text-amber-600', label: 'Low Stock', labelAr: 'مخزون منخفض' }
  return { percent, color: 'text-emerald-600', label: 'In Stock', labelAr: 'متوفر' }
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'الصيدلية' : 'Pharmacy'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? 'إدارة المخزون والأدوية' : 'Drug inventory & dispensing management'}</p>
        </div>
        <div className="flex gap-2">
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: isAr ? 'إجمالي الأدوية' : 'Total Medicines', value: mockMedicines.length, icon: Pill, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
          { label: isAr ? 'متوفر' : 'In Stock', value: inStock, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
          { label: isAr ? 'مخزون منخفض' : 'Low Stock', value: lowStock, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-500/10' },
          { label: isAr ? 'نفد المخزون' : 'Out of Stock', value: outOfStock, icon: PackageOpen, color: 'text-rose-600', bg: 'bg-rose-500/10' },
          { label: isAr ? 'قيمة المخزون' : 'Inventory Value', value: `$${totalValue.toLocaleString()}`, icon: TrendingUp, color: 'text-violet-600', bg: 'bg-violet-500/10' },
        ].map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{kpi.label}</p>
                      <p className="text-3xl font-extrabold mt-1">{kpi.value}</p>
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

      {/* Low Stock Alert */}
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
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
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
                <Badge className="text-[10px] bg-rose-500/10 text-rose-600">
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
                            <Badge className="text-[10px] bg-rose-500/10 text-rose-600">{isAr ? 'حرج' : 'Critical'}</Badge>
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
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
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
                      <span className="text-xs font-semibold text-[#038387]">{item.sold.toLocaleString()} {isAr ? 'وحدة' : 'units'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={percent} className="h-2 flex-1" />
                      <span className="text-[10px] text-muted-foreground w-8 text-right">{percent}%</span>
                    </div>
                  </motion.div>
                )
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {filters.map(f => (
            <Button key={f.key} variant={activeFilter === f.key ? 'default' : 'outline'} size="sm"
              className={`h-8 text-xs ${activeFilter === f.key ? 'bg-[#038387] hover:bg-[#038387]/90' : ''}`}
              onClick={() => setActiveFilter(f.key)}
            >
              {isAr ? f.labelAr : f.label}
              {f.key !== 'all' && <span className="ml-1 opacity-70">({mockMedicines.filter(m => m.status === f.key).length})</span>}
            </Button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder={isAr ? 'بحث بالاسم أو الفئة...' : 'Search by name or category...'}
            className="pl-10 h-9 text-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      {/* Medicine Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs">{isAr ? 'الدواء' : 'Medicine'}</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs hidden md:table-cell">{isAr ? 'الفئة' : 'Category'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden md:table-cell">{isAr ? 'الشكل' : 'Form'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs">{isAr ? 'المخزون' : 'Stock'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'مستوى إعادة الطلب' : 'Reorder Level'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'السعر' : 'Price'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'الانتهاء' : 'Expiry'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs">{isAr ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((med, index) => {
                  const stockLevel = getStockLevel(med.stock, med.minStock)
                  const needsReorder = med.stock <= med.minStock
                  return (
                    <motion.tr
                      key={med.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className={`border-b hover:bg-muted/20 transition-colors cursor-pointer ${needsReorder ? 'bg-amber-50/50 dark:bg-amber-950/10' : ''}`}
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
                        <div className="flex flex-col items-center gap-1">
                          <span className={`text-sm font-semibold ${stockLevel.color}`}>{med.stock.toLocaleString()}</span>
                          <Progress value={stockLevel.percent} className="h-1.5 w-16" />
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
                      <td className="py-3 px-4 text-center hidden lg:table-cell font-medium">${med.price}</td>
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
                          <Badge className={`text-[10px] ${getStatusBadge(med.status)}`}>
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
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {filteredMedicines.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">{isAr ? 'لا توجد أدوية' : 'No medicines found'}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
