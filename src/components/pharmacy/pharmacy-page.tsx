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
  Pill, Package, AlertTriangle, CheckCircle2, Plus, Search,
  ShoppingCart, TrendingUp, PackageOpen, ArrowRight
} from 'lucide-react'
import { mockMedicines } from '@/lib/mock-data'

function getStockLevel(stock: number, minStock: number): { percent: number; color: string; label: string } {
  const percent = Math.min((stock / (minStock * 3)) * 100, 100)
  if (stock === 0) return { percent: 0, color: 'text-rose-600', label: 'Out of Stock' }
  if (stock <= minStock) return { percent, color: 'text-amber-600', label: 'Low Stock' }
  return { percent, color: 'text-emerald-600', label: 'In Stock' }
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

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    'in-stock': 'In Stock',
    'low-stock': 'Low Stock',
    'out-of-stock': 'Out of Stock',
    'expired': 'Expired',
  }
  return labels[status] || status
}

export function PharmacyPage() {
  const { language } = useAppStore()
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
  const expiringSoon = mockMedicines.filter(m => {
    const exp = new Date(m.expiryDate)
    const now = new Date()
    const diff = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    return diff < 180
  }).length

  const totalValue = mockMedicines.reduce((sum, m) => sum + (m.stock * m.price), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{isAr ? 'الصيدلية' : 'Pharmacy'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? 'إدارة المخزون والأدوية' : 'Drug inventory & dispensing management'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <ShoppingCart className="w-4 h-4 mr-2" />
            {isAr ? 'طلب شراء' : 'Purchase Order'}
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
                      <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                    </div>
                    <div className={`w-9 h-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>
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
          <Button variant="outline" size="sm" className="h-7 text-xs border-amber-300 text-amber-700">
            {isAr ? 'إعادة طلب تلقائي' : 'Auto Reorder'}
          </Button>
        </motion.div>
      )}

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
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'السعر' : 'Price'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'الدُفعة' : 'Batch'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs hidden lg:table-cell">{isAr ? 'الانتهاء' : 'Expiry'}</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs">{isAr ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((med, index) => {
                  const stockLevel = getStockLevel(med.stock, med.minStock)
                  return (
                    <motion.tr
                      key={med.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b hover:bg-muted/20 transition-colors cursor-pointer"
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
                      <td className="py-3 px-4 text-center hidden lg:table-cell font-medium">${med.price}</td>
                      <td className="py-3 px-4 text-center hidden lg:table-cell text-xs text-muted-foreground">{med.batchNo}</td>
                      <td className="py-3 px-4 text-center hidden lg:table-cell text-xs text-muted-foreground">{med.expiryDate}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge className={`text-[10px] ${getStatusBadge(med.status)}`}>
                          {getStatusLabel(med.status)}
                        </Badge>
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
