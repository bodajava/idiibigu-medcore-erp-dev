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
  FlaskConical, Clock, AlertTriangle, CheckCircle2, Plus,
  Search, Filter, ChevronRight, ArrowUpDown, TrendingUp
} from 'lucide-react'
import { mockLabTests, dashboardKPIs } from '@/lib/mock-data'

const statusTabs = [
  { key: 'all', label: 'All', labelAr: 'الكل' },
  { key: 'ordered', label: 'Ordered', labelAr: 'مطلوب' },
  { key: 'collected', label: 'Collected', labelAr: 'تم جمعه' },
  { key: 'processing', label: 'Processing', labelAr: 'قيد المعالجة' },
  { key: 'completed', label: 'Completed', labelAr: 'مكتمل' },
  { key: 'approved', label: 'Approved', labelAr: 'معتمد' },
]

function getPriorityBadge(priority: string) {
  const styles: Record<string, string> = {
    stat: 'bg-rose-500/10 text-rose-600 border-rose-200',
    urgent: 'bg-amber-500/10 text-amber-600 border-amber-200',
    routine: 'bg-muted text-muted-foreground border-border',
  }
  return styles[priority] || styles.routine
}

function getStatusColor(status: string) {
  const styles: Record<string, string> = {
    ordered: 'bg-blue-500',
    collected: 'bg-cyan-500',
    processing: 'bg-amber-500',
    completed: 'bg-emerald-500',
    approved: 'bg-[#038387]',
  }
  return styles[status] || 'bg-gray-400'
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    ordered: 'Ordered',
    collected: 'Collected',
    processing: 'Processing',
    completed: 'Completed',
    approved: 'Approved',
  }
  return labels[status] || status
}

export function LaboratoryPage() {
  const { language, setCurrentPage, setSelectedPatientId } = useAppStore()
  const isAr = language === 'ar'
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredTests = mockLabTests.filter(t => {
    const matchesTab = activeTab === 'all' || t.status === activeTab
    const matchesSearch = searchQuery === '' ||
      t.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTab && matchesSearch
  })

  const ordered = mockLabTests.filter(t => t.status === 'ordered').length
  const collected = mockLabTests.filter(t => t.status === 'collected').length
  const processing = mockLabTests.filter(t => t.status === 'processing').length
  const completed = mockLabTests.filter(t => t.status === 'completed' || t.status === 'approved').length
  const urgentCount = mockLabTests.filter(t => t.priority === 'stat' || t.priority === 'urgent').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{isAr ? 'المعمل' : 'Laboratory'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? 'نظام معلومات المختبر (LIS)' : 'Laboratory Information System (LIS)'}</p>
        </div>
        <Button className="bg-[#038387] hover:bg-[#038387]/90 text-white">
          <Plus className="w-4 h-4 mr-2" />
          {isAr ? 'طلب تحليل جديد' : 'New Test Order'}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: isAr ? 'إجمالي الطلبات' : 'Total Orders', value: mockLabTests.length, icon: FlaskConical, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
          { label: isAr ? 'بانتظار الجمع' : 'Pending Collection', value: ordered, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-500/10' },
          { label: isAr ? 'قيد المعالجة' : 'Processing', value: processing, icon: Filter, color: 'text-amber-600', bg: 'bg-amber-500/10' },
          { label: isAr ? 'مكتمل اليوم' : 'Completed Today', value: completed, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
          { label: isAr ? 'عاجل / إسعافي' : 'Urgent / STAT', value: urgentCount, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-500/10' },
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

      {/* Status Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">{isAr ? 'تقدم الطلبات' : 'Order Progress'}</span>
            <div className="flex-1 flex h-3 rounded-full overflow-hidden bg-muted">
              {ordered > 0 && <div className="bg-blue-500" style={{ width: `${(ordered / mockLabTests.length) * 100}%` }} />}
              {collected > 0 && <div className="bg-cyan-500" style={{ width: `${(collected / mockLabTests.length) * 100}%` }} />}
              {processing > 0 && <div className="bg-amber-500" style={{ width: `${(processing / mockLabTests.length) * 100}%` }} />}
              {completed > 0 && <div className="bg-emerald-500" style={{ width: `${(completed / mockLabTests.length) * 100}%` }} />}
            </div>
            <span className="text-xs text-muted-foreground">{completed}/{mockLabTests.length} {isAr ? 'مكتمل' : 'done'}</span>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {statusTabs.map(tab => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? 'default' : 'outline'}
              size="sm"
              className={`h-8 text-xs ${activeTab === tab.key ? 'bg-[#038387] hover:bg-[#038387]/90' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {isAr ? tab.labelAr : tab.label}
              {tab.key !== 'all' && (
                <span className="ml-1 opacity-70">
                  ({mockLabTests.filter(t => t.status === tab.key).length})
                </span>
              )}
            </Button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={isAr ? 'بحث بالاسم أو التحليل...' : 'Search by patient or test...'}
            className="pl-10 h-9 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Test List */}
      <div className="space-y-3">
        {filteredTests.map((test, index) => (
          <motion.div
            key={test.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
          >
            <Card className="medical-card cursor-pointer" onClick={() => { setSelectedPatientId(test.patientId); setCurrentPage('patient-detail') }}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-2 h-full min-h-[60px] rounded-full ${getStatusColor(test.status)} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold">{test.testName}</h3>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityBadge(test.priority)}`}>
                          {test.priority.toUpperCase()}
                        </Badge>
                        <Badge className="text-[10px] bg-muted text-muted-foreground">{test.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{test.patientName} · {test.doctorName}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{test.id} · {test.orderedDate}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Badge variant="secondary" className="text-[10px]">
                      {isAr ? getStatusLabel(test.status) : getStatusLabel(test.status)}
                    </Badge>
                    {test.results.length > 0 && (
                      <span className="text-[10px] text-muted-foreground">
                        {test.results.filter(r => r.flag).length > 0 && (
                          <AlertTriangle className="w-3 h-3 text-amber-500 inline mr-1" />
                        )}
                        {test.results.length} {isAr ? 'نتائج' : 'results'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Results Table */}
                {test.results.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-muted-foreground">
                          <th className="text-left py-1 pr-2">{isAr ? 'المعيار' : 'Parameter'}</th>
                          <th className="text-center py-1">{isAr ? 'القيمة' : 'Value'}</th>
                          <th className="text-center py-1">{isAr ? 'الوحدة' : 'Unit'}</th>
                          <th className="text-center py-1">{isAr ? 'المرجع' : 'Reference'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {test.results.map((r, ri) => (
                          <tr key={ri} className={r.flag ? 'bg-amber-50 dark:bg-amber-950/20' : ''}>
                            <td className="py-1.5 pr-2 font-medium">{r.parameter}</td>
                            <td className="text-center py-1.5">
                              <span className={r.flag === 'high' ? 'text-rose-600 font-bold' : r.flag === 'low' ? 'text-blue-600 font-bold' : ''}>
                                {r.value}
                              </span>
                              {r.flag && <span className="ml-0.5 text-[10px]">{r.flag === 'high' ? '↑H' : '↓L'}</span>}
                            </td>
                            <td className="text-center py-1.5 text-muted-foreground">{r.unit}</td>
                            <td className="text-center py-1.5 text-muted-foreground">{r.reference}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {filteredTests.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <FlaskConical className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">{isAr ? 'لا توجد نتائج' : 'No tests found'}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
