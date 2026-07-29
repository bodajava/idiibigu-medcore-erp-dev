'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  FlaskConical, Clock, AlertTriangle, CheckCircle2, Plus,
  Search, Filter, ChevronRight, ArrowUpDown, TrendingUp,
  Download, Eye, CheckCheck, Send, Timer, Printer, FileDown
} from 'lucide-react'
import { mockLabTests, dashboardKPIs } from '@/lib/mock-data'
import { exportToCSV } from '@/lib/csv-export'
import { generateLabReportPdf } from '@/lib/pdf-utils'
import { toast } from 'sonner'

const statusTabs = [
  { key: 'all', label: 'All', labelAr: '\u0627\u0644\u0643\u0644' },
  { key: 'ordered', label: 'Ordered', labelAr: '\u0645\u0637\u0644\u0648\u0628' },
  { key: 'collected', label: 'Collected', labelAr: '\u062a\u0645 \u062c\u0645\u0639\u0647' },
  { key: 'processing', label: 'Processing', labelAr: '\u0642\u064a\u062f \u0627\u0644\u0645\u0639\u0627\u0644\u062c\u0629' },
  { key: 'completed', label: 'Completed', labelAr: '\u0645\u0643\u062a\u0645\u0644' },
  { key: 'approved', label: 'Approved', labelAr: '\u0645\u0639\u062a\u0645\u062f' },
]

const statusSteps = ['ordered', 'collected', 'processing', 'completed', 'approved'] as const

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

function AnimatedWorkflowIndicator({ status }: { status: string }) {
  const currentIdx = statusSteps.indexOf(status as typeof statusSteps[number])

  return (
    <div className="flex items-center gap-0">
      {statusSteps.map((step, idx) => {
        const isCompleted = idx < currentIdx
        const isCurrent = idx === currentIdx
        const isPending = idx > currentIdx

        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center">
              <motion.div
                className={`w-3 h-3 rounded-full ${
                  isCompleted
                    ? 'bg-[#038387]'
                    : isCurrent
                      ? 'bg-amber-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                }`}
                animate={isCurrent ? { scale: [1, 1.3, 1] } : {}}
                transition={isCurrent ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
              />
              <span className="text-[8px] text-muted-foreground mt-0.5 hidden lg:block max-w-[48px] text-center leading-tight">
                {getStatusLabel(step)}
              </span>
            </div>
            {idx < statusSteps.length - 1 && (
              <div
                className={`h-0.5 w-4 md:w-6 ${
                  idx < currentIdx ? 'bg-[#038387]' : 'bg-gray-200 dark:bg-gray-700'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

interface LabCsvRow {
  'Test ID': string
  'Patient Name': string
  'Test Name': string
  'Category': string
  'Status': string
  'Result': string
  'Date': string
}

export function LaboratoryPage() {
  const { language, setCurrentPage, setSelectedPatientId } = useAppStore()
  const isAr = language === 'ar'
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('all')

  const handleDownloadReport = async (test: typeof mockLabTests[number]) => {
    try {
      await generateLabReportPdf(test)
      toast.success(isAr ? 'تم إنشاء تقرير PDF' : 'Lab report PDF generated')
    } catch {
      toast.error(isAr ? 'فشل إنشاء التقرير' : 'Failed to generate report')
    }
  }

  const handlePrintReport = async (test: typeof mockLabTests[number]) => {
    await handleDownloadReport(test)
  }

  const filteredTests = mockLabTests.filter(t => {
    const matchesTab = activeTab === 'all' || t.status === activeTab
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter
    const matchesSearch = searchQuery === '' ||
      t.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTab && matchesPriority && matchesSearch
  })

  const ordered = mockLabTests.filter(t => t.status === 'ordered').length
  const collected = mockLabTests.filter(t => t.status === 'collected').length
  const processing = mockLabTests.filter(t => t.status === 'processing').length
  const completed = mockLabTests.filter(t => t.status === 'completed' || t.status === 'approved').length
  const urgentCount = mockLabTests.filter(t => t.priority === 'stat' || t.priority === 'urgent').length

  // Average turnaround time (simulated)
  const avgTurnaroundHours = 4.2

  const handleExportCSV = () => {
    const csvData: LabCsvRow[] = filteredTests.map(t => ({
      'Test ID': t.id,
      'Patient Name': t.patientName,
      'Test Name': t.testName,
      'Category': t.category,
      'Status': t.status.charAt(0).toUpperCase() + t.status.slice(1),
      'Result': t.results.length > 0 ? t.results.map(r => `${r.parameter}: ${r.value} ${r.unit}`).join('; ') : 'Pending',
      'Date': t.orderedDate,
    }))
    exportToCSV(csvData, [
      { key: 'Test ID', label: 'Test ID' },
      { key: 'Patient Name', label: 'Patient Name' },
      { key: 'Test Name', label: 'Test Name' },
      { key: 'Category', label: 'Category' },
      { key: 'Status', label: 'Status' },
      { key: 'Result', label: 'Result' },
      { key: 'Date', label: 'Date' },
    ], 'lab-test-results')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{isAr ? '\u0627\u0644\u0645\u0639\u0645\u0644' : 'Laboratory'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{isAr ? '\u0646\u0638\u0627\u0645 \u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0627\u0644\u0645\u062e\u062a\u0628\u0631 (LIS)' : 'Laboratory Information System (LIS)'}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4 mr-2" />
            {isAr ? '\u062a\u0635\u062f\u064a\u0631 CSV' : 'Export CSV'}
          </Button>
          <Button className="bg-[#038387] hover:bg-[#038387]/90 text-white">
            <Plus className="w-4 h-4 mr-2" />
            {isAr ? '\u0637\u0644\u0628 \u062a\u062d\u0644\u064a\u0644 \u062c\u062f\u064a\u062f' : 'New Test Order'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {[
          { label: isAr ? '\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0637\u0644\u0628\u0627\u062a' : 'Total Orders', value: mockLabTests.length, icon: FlaskConical, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
          { label: isAr ? '\u0628\u0627\u0646\u062a\u0638\u0627\u0631 \u0627\u0644\u062c\u0645\u0639' : 'Pending Collection', value: ordered, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-500/10' },
          { label: isAr ? '\u0642\u064a\u062f \u0627\u0644\u0645\u0639\u0627\u0644\u062c\u0629' : 'Processing', value: processing, icon: Filter, color: 'text-amber-600', bg: 'bg-amber-500/10' },
          { label: isAr ? '\u0645\u0643\u062a\u0645\u0644 \u0627\u0644\u064a\u0648\u0645' : 'Completed Today', value: completed, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
          { label: isAr ? '\u0639\u0627\u062c\u0644 / \u0625\u0633\u0639\u0627\u0641\u064a' : 'Urgent / STAT', value: urgentCount, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-500/10' },
          { label: isAr ? '\u0645\u062a\u0648\u0633\u0637 \u0648\u0642\u062a \u0627\u0644\u0645\u0639\u0627\u0644\u062c\u0629' : 'Avg Turnaround', value: `${avgTurnaroundHours}h`, icon: Timer, color: 'text-violet-600', bg: 'bg-violet-500/10' },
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
                    <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center shadow-sm`}>
                      <Icon className={`w-6 h-6 ${kpi.color}`} />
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
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">{isAr ? '\u062a\u0642\u062f\u0645 \u0627\u0644\u0637\u0644\u0628\u0627\u062a' : 'Order Progress'}</span>
            <div className="flex-1 flex h-3 rounded-full overflow-hidden bg-muted">
              {ordered > 0 && <div className="bg-blue-500" style={{ width: `${(ordered / mockLabTests.length) * 100}%` }} />}
              {collected > 0 && <div className="bg-cyan-500" style={{ width: `${(collected / mockLabTests.length) * 100}%` }} />}
              {processing > 0 && <div className="bg-amber-500" style={{ width: `${(processing / mockLabTests.length) * 100}%` }} />}
              {completed > 0 && <div className="bg-emerald-500" style={{ width: `${(completed / mockLabTests.length) * 100}%` }} />}
            </div>
            <span className="text-xs text-muted-foreground">{completed}/{mockLabTests.length} {isAr ? '\u0645\u0643\u062a\u0645\u0644' : 'done'}</span>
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
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-full sm:w-[140px] h-9 text-xs">
              <Filter className="mr-2 h-3.5 w-3.5" />
              <SelectValue placeholder={isAr ? '\u0627\u0644\u0623\u0648\u0644\u0648\u064a\u0629' : 'Priority'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isAr ? '\u0627\u0644\u0643\u0644' : 'All Priorities'}</SelectItem>
              <SelectItem value="routine">{isAr ? '\u0631\u0648\u062a\u064a\u0646\u064a' : 'Routine'}</SelectItem>
              <SelectItem value="urgent">{isAr ? '\u0639\u0627\u062c\u0644' : 'Urgent'}</SelectItem>
              <SelectItem value="stat">STAT</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1 sm:flex-none sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={isAr ? '\u0628\u062d\u062b \u0628\u0627\u0644\u0627\u0633\u0645 \u0623\u0648 \u0627\u0644\u062a\u062d\u0644\u064a\u0644...' : 'Search by patient or test...'}
              className="pl-10 h-9 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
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
            <Card className="medical-card">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer" onClick={() => { setSelectedPatientId(test.patientId); setCurrentPage('patient-detail') }}>
                    <div className={`w-2 h-full min-h-[60px] rounded-full ${getStatusColor(test.status)} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold">{test.testName}</h3>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityBadge(test.priority)}`}>
                          {test.priority.toUpperCase()}
                        </Badge>
                        <Badge className="text-[10px] bg-muted text-muted-foreground">{test.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{test.patientName} \u00b7 {test.doctorName}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{test.id} \u00b7 {test.orderedDate}</p>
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
                        {test.results.length} {isAr ? '\u0646\u062a\u0627\u0626\u062c' : 'results'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Animated Workflow Indicator */}
                <div className="mt-3 pt-3 border-t border-border/50">
                  <AnimatedWorkflowIndicator status={test.status} />
                </div>

                {/* Results Table */}
                {test.results.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <div className="overflow-x-auto -mx-2 px-2">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-muted-foreground">
                          <th className="text-left py-1 pr-2">{isAr ? '\u0627\u0644\u0645\u0639\u064a\u0627\u0631' : 'Parameter'}</th>
                          <th className="text-center py-1">{isAr ? '\u0627\u0644\u0642\u064a\u0645\u0629' : 'Value'}</th>
                          <th className="text-center py-1">{isAr ? '\u0627\u0644\u0648\u062d\u062f\u0629' : 'Unit'}</th>
                          <th className="text-center py-1">{isAr ? '\u0627\u0644\u0645\u0631\u062c\u0639' : 'Reference'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {test.results.map((r, ri) => (
                          <tr key={ri} className={r.flag ? 'bg-amber-50 dark:bg-amber-950/20' : ''}>
                            <td className="py-1.5 pr-2 font-medium">{r.parameter}</td>
                            <td className="text-center py-1.5 font-mono tabular-nums">
                              <span className={r.flag === 'high' ? 'text-rose-600 font-bold' : r.flag === 'low' ? 'text-blue-600 font-bold' : ''}>
                                {r.value}
                              </span>
                              {r.flag && <span className="ml-0.5 text-[10px]">{r.flag === 'high' ? '\u2191H' : '\u2193L'}</span>}
                            </td>
                            <td className="text-center py-1.5 text-muted-foreground">{r.unit}</td>
                            <td className="text-center py-1.5 text-muted-foreground">{r.reference}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>
                )}

                {/* Action Column */}
                <div className="mt-3 pt-2 flex items-center gap-2 border-t border-border/50">
                  <Button variant="ghost" size="sm" className="h-7 text-xs">
                    <Eye className="w-3 h-3 mr-1" />
                    {isAr ? '\u0639\u0631\u0636 \u0627\u0644\u0646\u062a\u0627\u0626\u062c' : 'View Results'}
                  </Button>
                  {(test.status === 'completed') && (
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-[#038387] hover:text-[#038387]">
                      <CheckCheck className="w-3 h-3 mr-1" />
                      {isAr ? '\u0627\u0639\u062a\u0645\u0627\u062f' : 'Approve'}
                    </Button>
                  )}
                  {test.status === 'approved' && (
                    <>
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-[#038387] hover:text-[#038387]">
                        <Send className="w-3 h-3 mr-1" />
                        {isAr ? '\u0625\u0631\u0633\u0627\u0644 \u0644\u0644\u0637\u0628\u064a\u0628' : 'Send to Doctor'}
                      </Button>
                      <div className="ms-auto flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => handlePrintReport(test)}>
                          <Printer className="w-3 h-3 mr-1" />
                          {isAr ? '\u0637\u0628\u0627\u0639\u0629' : 'Print'}
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => handleDownloadReport(test)}>
                          <FileDown className="w-3 h-3 mr-1" />
                          PDF
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {filteredTests.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <FlaskConical className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">{isAr ? '\u0644\u0627 \u062a\u0648\u062c\u062f \u0646\u062a\u0627\u0626\u062c' : 'No tests found'}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
