'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  FileText, Heart, DollarSign, Stethoscope, Shield, FlaskConical, ScanLine,
  Package, Users, Search, Download, Calendar, ChevronRight, BarChart3,
  Clock, Eye
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'

interface ReportCategory {
  id: string
  name: string
  nameAr: string
  icon: typeof FileText
  count: number
  color: string
  bg: string
  reports: { name: string; nameAr: string; date: string; type: string }[]
}

const reportCategories: ReportCategory[] = [
  {
    id: 'medical', name: 'Medical', nameAr: 'الطبي', icon: Heart, count: 24,
    color: 'text-rose-600', bg: 'bg-rose-500/10',
    reports: [
      { name: 'Patient Diagnosis Report', nameAr: 'تقرير تشخيص المريض', date: '2025-01-15', type: 'PDF' },
      { name: 'Treatment Summary', nameAr: 'ملخص العلاج', date: '2025-01-14', type: 'PDF' },
      { name: 'Patient Statistics', nameAr: 'إحصائيات المرضى', date: '2025-01-13', type: 'Excel' },
    ],
  },
  {
    id: 'financial', name: 'Financial', nameAr: 'المالي', icon: DollarSign, count: 18,
    color: 'text-emerald-600', bg: 'bg-emerald-500/10',
    reports: [
      { name: 'Monthly Revenue Report', nameAr: 'تقرير الإيرادات الشهري', date: '2025-01-14', type: 'PDF' },
      { name: 'Expense Breakdown', nameAr: 'تفصيل المصروفات', date: '2025-01-13', type: 'Excel' },
      { name: 'Profit & Loss Statement', nameAr: 'قائمة الأرباح والخسائر', date: '2025-01-12', type: 'PDF' },
    ],
  },
  {
    id: 'doctor', name: 'Doctor', nameAr: 'الأطباء', icon: Stethoscope, count: 12,
    color: 'text-[#038387]', bg: 'bg-[#038387]/10',
    reports: [
      { name: 'Doctor Performance Report', nameAr: 'تقرير أداء الأطباء', date: '2025-01-15', type: 'PDF' },
      { name: 'Patient-Doctor Ratio', nameAr: 'نسبة المرضى للأطباء', date: '2025-01-12', type: 'Excel' },
    ],
  },
  {
    id: 'insurance', name: 'Insurance', nameAr: 'التأمين', icon: Shield, count: 15,
    color: 'text-violet-600', bg: 'bg-violet-500/10',
    reports: [
      { name: 'Claims Summary', nameAr: 'ملخص المطالبات', date: '2025-01-14', type: 'PDF' },
      { name: 'Insurance Provider Analysis', nameAr: 'تحليل شركات التأمين', date: '2025-01-11', type: 'PDF' },
    ],
  },
  {
    id: 'lab', name: 'Laboratory', nameAr: 'المختبر', icon: FlaskConical, count: 20,
    color: 'text-cyan-600', bg: 'bg-cyan-500/10',
    reports: [
      { name: 'Test Volume Report', nameAr: 'تقرير حجم الاختبارات', date: '2025-01-15', type: 'Excel' },
      { name: 'Critical Results Log', nameAr: 'سجل النتائج الحرجة', date: '2025-01-14', type: 'PDF' },
    ],
  },
  {
    id: 'radiology', name: 'Radiology', nameAr: 'الأشعة', icon: ScanLine, count: 10,
    color: 'text-amber-600', bg: 'bg-amber-500/10',
    reports: [
      { name: 'Imaging Statistics', nameAr: 'إحصائيات التصوير', date: '2025-01-13', type: 'PDF' },
      { name: 'Equipment Usage Report', nameAr: 'تقرير استخدام المعدات', date: '2025-01-10', type: 'Excel' },
    ],
  },
  {
    id: 'inventory', name: 'Inventory', nameAr: 'المخزون', icon: Package, count: 16,
    color: 'text-orange-600', bg: 'bg-orange-500/10',
    reports: [
      { name: 'Stock Level Report', nameAr: 'تقرير مستويات المخزون', date: '2025-01-15', type: 'Excel' },
      { name: 'Expiry Tracking', nameAr: 'تتبع انتهاء الصلاحية', date: '2025-01-14', type: 'PDF' },
    ],
  },
  {
    id: 'hr', name: 'HR', nameAr: 'الموارد البشرية', icon: Users, count: 8,
    color: 'text-indigo-600', bg: 'bg-indigo-500/10',
    reports: [
      { name: 'Attendance Report', nameAr: 'تقرير الحضور', date: '2025-01-14', type: 'Excel' },
      { name: 'Payroll Summary', nameAr: 'ملخص الرواتب', date: '2025-01-12', type: 'PDF' },
    ],
  },
]

const recentReports = [
  { id: 1, name: 'Daily Patient Census', nameAr: 'الإحصاء اليومي للمرضى', category: 'medical', date: '2025-01-15 09:30', type: 'PDF', size: '2.4 MB', generatedBy: 'System' },
  { id: 2, name: 'Revenue Dashboard Export', nameAr: 'تصدير لوحة الإيرادات', category: 'financial', date: '2025-01-15 08:45', type: 'Excel', size: '1.8 MB', generatedBy: 'Dr. Admin' },
  { id: 3, name: 'Lab Test Summary', nameAr: 'ملخص اختبارات المختبر', category: 'lab', date: '2025-01-14 17:20', type: 'PDF', size: '3.1 MB', generatedBy: 'Lab Manager' },
  { id: 4, name: 'Insurance Claims Report', nameAr: 'تقرير مطالبات التأمين', category: 'insurance', date: '2025-01-14 16:00', type: 'PDF', size: '4.2 MB', generatedBy: 'Billing Dept' },
  { id: 5, name: 'Monthly Staff Report', nameAr: 'التقرير الشهري للموظفين', category: 'hr', date: '2025-01-14 14:30', type: 'Excel', size: '1.5 MB', generatedBy: 'HR Manager' },
  { id: 6, name: 'Medicine Expiry Alert', nameAr: 'تنبيه انتهاء صلاحية الأدوية', category: 'inventory', date: '2025-01-14 10:15', type: 'PDF', size: '890 KB', generatedBy: 'System' },
  { id: 7, name: 'Doctor Performance Q4', nameAr: 'أداء الأطباء الربع الرابع', category: 'doctor', date: '2025-01-13 16:45', type: 'PDF', size: '5.6 MB', generatedBy: 'Medical Director' },
  { id: 8, name: 'Radiology Volume Report', nameAr: 'تقرير حجم الأشعة', category: 'radiology', date: '2025-01-13 11:30', type: 'Excel', size: '2.1 MB', generatedBy: 'Radiology Dept' },
]

export function ReportsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const totalReports = reportCategories.reduce((sum, cat) => sum + cat.count, 0)

  const displayReports = selectedCategory
    ? recentReports.filter(r => r.category === selectedCategory)
    : recentReports

  const categoryIconMap: Record<string, typeof FileText> = {
    medical: Heart, financial: DollarSign, doctor: Stethoscope, insurance: Shield,
    lab: FlaskConical, radiology: ScanLine, inventory: Package, hr: Users,
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{isAr ? 'مركز التقارير' : 'Reports Center'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'عرض وتحميل جميع التقارير حسب الفئة' : 'View and download reports by category'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 me-2" />
            {isAr ? 'تصدير الكل' : 'Export All'}
          </Button>
          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
            <BarChart3 className="w-4 h-4 me-2" />
            {isAr ? 'إنشاء تقرير' : 'New Report'}
          </Button>
        </div>
      </div>

      {/* Report Categories Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">{isAr ? 'أقسام التقارير' : 'Report Categories'}</h2>
          <Badge variant="secondary" className="text-xs">{totalReports} {isAr ? 'تقرير' : 'reports'}</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {reportCategories.map((category, index) => {
            const Icon = category.icon
            const isSelected = selectedCategory === category.id
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <Card
                  className={`medical-card cursor-pointer transition-all ${isSelected ? 'border-[#038387]/50 ring-1 ring-[#038387]/20' : 'hover:border-primary/20'}`}
                  onClick={() => setSelectedCategory(isSelected ? null : category.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className={`w-10 h-10 rounded-xl ${category.bg} flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${category.color}`} />
                      </div>
                      <Badge variant="secondary" className="text-xs">{category.count}</Badge>
                    </div>
                    <p className="text-sm font-semibold mt-3">{isAr ? category.nameAr : category.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {category.reports.length} {isAr ? 'تقارير متاحة' : 'available reports'}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold">{isAr ? 'التقارير الأخيرة' : 'Recent Reports'}</CardTitle>
              {selectedCategory && (
                <Badge className="bg-[#038387] text-white text-xs">
                  {reportCategories.find(c => c.id === selectedCategory)?.[isAr ? 'nameAr' : 'name']}
                  <button onClick={(e) => { e.stopPropagation(); setSelectedCategory(null) }} className="ms-1 hover:opacity-70">×</button>
                </Badge>
              )}
            </div>
            <Badge variant="secondary" className="text-xs">{displayReports.length} {isAr ? 'تقارير' : 'reports'}</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {displayReports.map((report) => {
              const catData = reportCategories.find(c => c.id === report.category)
              const CategoryIcon = catData ? categoryIconMap[report.category] || FileText : FileText
              return (
                <div key={report.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-colors cursor-pointer">
                  <div className={`w-9 h-9 rounded-lg ${catData?.bg || 'bg-gray-100'} flex items-center justify-center shrink-0`}>
                    <CategoryIcon className={`w-4 h-4 ${catData?.color || 'text-gray-600'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{isAr ? report.nameAr : report.name}</p>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{report.type}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {report.generatedBy} · {report.date} · {report.size}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
