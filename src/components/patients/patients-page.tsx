'use client'

import { useState, useMemo, useCallback } from 'react'
import { useAppStore } from '@/store/app-store'
import { usePatients } from '@/hooks/use-api'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Search, Users, UserCheck, UserX, AlertTriangle, Phone, Calendar,
  ChevronLeft, ChevronRight, Download, Filter, Plus, UserCircle,
  ArrowUpDown, ArrowUp, ArrowDown,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useSort, SortDirection } from '@/lib/use-sort'
import { exportToCSV } from '@/lib/csv-export'
import { PatientQuickView } from '@/components/patients/patient-quick-view'
import { toast } from 'sonner'

type SortableKey = 'name' | 'nationalId' | 'gender' | 'bloodType' | 'insurance' | 'lastVisit' | 'status' | 'balance'

function SortHeader({
  sortKeyVal,
  label,
  className,
  isActive,
  sortDir,
  onToggle,
}: {
  sortKeyVal: SortableKey
  label: string
  className?: string
  isActive: boolean
  sortDir: SortDirection
  onToggle: (key: SortableKey) => void
}) {
  return (
    <TableHead
      className={`text-xs font-semibold cursor-pointer select-none hover:text-[#038387] transition-colors ${className ?? ''}`}
      onClick={() => onToggle(sortKeyVal)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {isActive ? (
          sortDir === 'asc' ? (
            <ArrowUp className="w-3.5 h-3.5 text-[#038387]" />
          ) : (
            <ArrowDown className="w-3.5 h-3.5 text-[#038387]" />
          )
        ) : (
          <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />
        )}
      </span>
    </TableHead>
  )
}

export function PatientsPage() {
  const { language, setCurrentPage, setSelectedPatientId } = useAppStore()
  const isAr = language === 'ar'

  const { data: patients = [], isLoading, isError, refetch } = usePatients()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [genderFilter, setGenderFilter] = useState<string>('all')
  const [currentPage, setCurrentPageNum] = useState(1)
  const pageSize = 8

  const filteredPatients = useMemo(() => {
    return patients.filter((p: Record<string, unknown>) => {
      const matchesSearch =
        searchQuery === '' ||
        (p.name as string).toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.nationalId as string).toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.phone as string).includes(searchQuery)

      const matchesStatus = statusFilter === 'all' || p.status === statusFilter
      const matchesGender = genderFilter === 'all' || p.gender === genderFilter

      return matchesSearch && matchesStatus && matchesGender
    })
  }, [searchQuery, statusFilter, genderFilter, patients])

  const { sortedData, sortKey, sortDir, toggleSort } = useSort(
    filteredPatients as unknown as Record<string, unknown>[],
  )

  const totalPages = Math.ceil(sortedData.length / pageSize)
  const paginatedPatients = sortedData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  const activeCount = patients.filter((p: Record<string, unknown>) => p.status === 'active').length
  const criticalCount = patients.filter((p: Record<string, unknown>) => p.status === 'critical').length
  const inactiveCount = patients.filter((p: Record<string, unknown>) => p.status === 'inactive').length

  const handleExport = useCallback(() => {
    const exportData = sortedData.map((p) => ({
      Name: p.name as string,
      'National ID': p.nationalId as string,
      Gender: p.gender as string,
      'Blood Type': p.bloodType as string,
      Insurance: p.insurance as string,
      'Last Visit': p.lastVisit as string,
      Status: p.status as string,
      Balance: p.balance as number,
    }))
    exportToCSV(
      exportData as unknown as Record<string, unknown>[],
      [
        { key: 'Name', label: 'Name' },
        { key: 'National ID', label: 'National ID' },
        { key: 'Gender', label: 'Gender' },
        { key: 'Blood Type', label: 'Blood Type' },
        { key: 'Insurance', label: 'Insurance' },
        { key: 'Last Visit', label: 'Last Visit' },
        { key: 'Status', label: 'Status' },
        { key: 'Balance', label: 'Balance' },
      ],
      'patients',
    )
    toast.success(
      isAr
        ? `تم تصدير ${sortedData.length} سجل مريض بنجاح`
        : `Exported ${sortedData.length} patient records successfully`,
    )
  }, [sortedData, isAr])

  const kpiCards = [
    {
      label: isAr ? 'إجمالي المرضى' : 'Total Patients',
      value: patients.length,
      icon: Users,
      color: 'text-[#038387]',
      bg: 'bg-[#038387]/10',
    },
    {
      label: isAr ? 'نشط' : 'Active',
      value: activeCount,
      icon: UserCheck,
      color: 'text-emerald-600',
      bg: 'bg-emerald-500/10',
    },
    {
      label: isAr ? 'حرج' : 'Critical',
      value: criticalCount,
      icon: AlertTriangle,
      color: 'text-rose-600',
      bg: 'bg-rose-500/10',
    },
    {
      label: isAr ? 'غير نشط' : 'Inactive',
      value: inactiveCount,
      icon: UserX,
      color: 'text-gray-500',
      bg: 'bg-gray-500/10',
    },
  ]

  function getStatusBadge(status: string) {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 border-0 text-xs">
            {isAr ? 'نشط' : 'Active'}
          </Badge>
        )
      case 'critical':
        return (
          <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400 border-0 text-xs">
            {isAr ? 'حرج' : 'Critical'}
          </Badge>
        )
      case 'inactive':
        return (
          <Badge className="bg-gray-100 text-gray-600 dark:bg-gray-800/40 dark:text-gray-400 border-0 text-xs">
            {isAr ? 'غير نشط' : 'Inactive'}
          </Badge>
        )
      default:
        return null
    }
  }

  function getGenderDisplay(gender: string) {
    if (gender === 'male') return isAr ? 'ذكر' : 'Male'
    return isAr ? 'أنثى' : 'Female'
  }

  function formatDate(dateStr: string) {
    const date = new Date(dateStr)
    return date.toLocaleDateString(isAr ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const handleToggleSort = useCallback(
    (key: SortableKey) => {
      toggleSort(key as keyof Record<string, unknown>)
    },
    [toggleSort],
  )

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isAr ? 'المرضى' : 'Patients'}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr
              ? 'إدارة سجلات المرضى والمعلومات الطبية'
              : 'Manage patient records and medical information'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={handleExport}
          >
            <Download className="w-3.5 h-3.5" />
            {isAr ? 'تصدير' : 'Export'}
          </Button>
          <Button size="sm" className="h-8 text-xs gap-1.5 bg-[#038387] hover:bg-[#038387]/90">
            <Plus className="w-3.5 h-3.5" />
            {isAr ? 'مريض جديد' : 'New Patient'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">
                        {kpi.label}
                      </p>
                      <p className="text-3xl font-extrabold tracking-tight mt-1">
                        {kpi.value}
                      </p>
                    </div>
                    <div
                      className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center shadow-sm`}
                    >
                      <Icon className={`w-6 h-6 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Filters & Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={
                  isAr
                    ? 'ابحث بالاسم أو رقم الهوية أو الهاتف...'
                    : 'Search by name, ID, or phone...'
                }
                className="pl-9 h-9 text-sm"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPageNum(1)
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-muted-foreground hidden sm:block" />
                <Select
                  value={statusFilter}
                  onValueChange={(val) => {
                    setStatusFilter(val)
                    setCurrentPageNum(1)
                  }}
                >
                  <SelectTrigger className="h-9 text-xs w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {isAr ? 'كل الحالات' : 'All Status'}
                    </SelectItem>
                    <SelectItem value="active">
                      {isAr ? 'نشط' : 'Active'}
                    </SelectItem>
                    <SelectItem value="critical">
                      {isAr ? 'حرج' : 'Critical'}
                    </SelectItem>
                    <SelectItem value="inactive">
                      {isAr ? 'غير نشط' : 'Inactive'}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Select
                value={genderFilter}
                onValueChange={(val) => {
                  setGenderFilter(val)
                  setCurrentPageNum(1)
                }}
              >
                <SelectTrigger className="h-9 text-xs w-[110px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {isAr ? 'كل الجنس' : 'All Gender'}
                  </SelectItem>
                  <SelectItem value="male">
                    {isAr ? 'ذكر' : 'Male'}
                  </SelectItem>
                  <SelectItem value="female">
                    {isAr ? 'أنثى' : 'Female'}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                {isAr ? 'سجل المرضى' : 'Patient Records'}
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {filteredPatients.length} {isAr ? 'مريض' : 'patients'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <SortHeader sortKeyVal="name" label={isAr ? 'المريض' : 'Patient'} isActive={sortKey === 'name'} sortDir={sortDir} onToggle={handleToggleSort} />
                <SortHeader sortKeyVal="nationalId" label={isAr ? 'رقم الهوية' : 'National ID'} isActive={sortKey === 'nationalId'} sortDir={sortDir} onToggle={handleToggleSort} className="hidden sm:table-cell" />
                <SortHeader sortKeyVal="gender" label={isAr ? 'الجنس' : 'Gender'} isActive={sortKey === 'gender'} sortDir={sortDir} onToggle={handleToggleSort} className="hidden md:table-cell" />
                <SortHeader sortKeyVal="bloodType" label={isAr ? 'مجموعة الدم' : 'Blood'} isActive={sortKey === 'bloodType'} sortDir={sortDir} onToggle={handleToggleSort} className="hidden lg:table-cell" />
                <SortHeader sortKeyVal="insurance" label={isAr ? 'التأمين' : 'Insurance'} isActive={sortKey === 'insurance'} sortDir={sortDir} onToggle={handleToggleSort} className="hidden lg:table-cell" />
                <SortHeader sortKeyVal="lastVisit" label={isAr ? 'آخر زيارة' : 'Last Visit'} isActive={sortKey === 'lastVisit'} sortDir={sortDir} onToggle={handleToggleSort} className="hidden md:table-cell" />
                <SortHeader sortKeyVal="status" label={isAr ? 'الحالة' : 'Status'} isActive={sortKey === 'status'} sortDir={sortDir} onToggle={handleToggleSort} />
                <SortHeader sortKeyVal="balance" label={isAr ? 'الرصيد' : 'Balance'} isActive={sortKey === 'balance'} sortDir={sortDir} onToggle={handleToggleSort} className="text-end" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-muted animate-pulse" />
                        <div className="space-y-2">
                          <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                          <div className="h-3 w-16 bg-muted animate-pulse rounded" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell"><div className="h-4 w-20 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell className="hidden md:table-cell"><div className="h-4 w-12 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell className="hidden lg:table-cell"><div className="h-5 w-8 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell className="hidden lg:table-cell"><div className="h-4 w-16 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell className="hidden md:table-cell"><div className="h-4 w-20 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell><div className="h-5 w-14 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell className="text-end"><div className="h-4 w-12 bg-muted animate-pulse rounded ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <AlertTriangle className="w-8 h-8 text-rose-500" />
                      <p className="text-sm">{isAr ? 'حدث خطأ أثناء تحميل البيانات' : 'Failed to load patient data'}</p>
                      <Button variant="outline" size="sm" onClick={() => refetch()} className="h-8 text-xs gap-1.5">
                        {isAr ? 'إعادة المحاولة' : 'Retry'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : paginatedPatients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <UserCircle className="w-8 h-8" />
                      <p className="text-sm">
                        {isAr ? 'لا توجد نتائج' : 'No patients found'}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedPatients.map((patient, index) => (
                  <PatientQuickView
                    key={(patient as Record<string, unknown>).id as string}
                    patientId={(patient as Record<string, unknown>).id as string}
                  >
                    <motion.tr
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b transition-colors hover:bg-muted/50 cursor-pointer"
                      onClick={() => {
                        setSelectedPatientId((patient as Record<string, unknown>).id as string)
                        setCurrentPage('patient-detail')
                      }}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#038387]/10 flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-[#038387]">
                              {((patient as Record<string, unknown>).name as string)
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate max-w-[140px]">
                              {(patient as Record<string, unknown>).name as string}
                            </p>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              <p className="text-[11px] truncate max-w-[120px]">
                                {(patient as Record<string, unknown>).phone as string}
                              </p>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="text-xs font-mono">{(patient as Record<string, unknown>).nationalId as string}</span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="text-xs">{getGenderDisplay((patient as Record<string, unknown>).gender as string)}</span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline" className="text-[10px] px-2 py-0 h-6 font-semibold">
                          {(patient as Record<string, unknown>).bloodType as string}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className="text-xs truncate max-w-[110px] block">
                          {(patient as Record<string, unknown>).insurance as string}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {formatDate((patient as Record<string, unknown>).lastVisit as string)}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge((patient as Record<string, unknown>).status as string)}</TableCell>
                      <TableCell className="text-end">
                        <span
                          className={`text-xs font-semibold ${
                            ((patient as Record<string, unknown>).balance as number) > 0
                              ? 'text-amber-600'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {((patient as Record<string, unknown>).balance as number) > 0
                            ? `$${((patient as Record<string, unknown>).balance as number).toLocaleString()}`
                            : '—'}
                        </span>
                      </TableCell>
                    </motion.tr>
                  </PatientQuickView>
                ))
              )}
            </TableBody>
          </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <p className="text-xs text-muted-foreground">
                {isAr
                  ? `عرض ${(currentPage - 1) * pageSize + 1} - ${Math.min(currentPage * pageSize, sortedData.length)} من ${sortedData.length}`
                  : `Showing ${(currentPage - 1) * pageSize + 1} - ${Math.min(currentPage * pageSize, sortedData.length)} of ${sortedData.length}`}
              </p>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPageNum((p) => p - 1)}
                >
                  {isAr ? (
                    <ChevronRight className="w-4 h-4" />
                  ) : (
                    <ChevronLeft className="w-4 h-4" />
                  )}
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={page === currentPage ? 'default' : 'outline'}
                    size="sm"
                    className={`h-8 w-8 p-0 text-xs ${page === currentPage ? 'bg-[#038387] hover:bg-[#038387]/90' : ''}`}
                    onClick={() => setCurrentPageNum(page)}
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPageNum((p) => p + 1)}
                >
                  {isAr ? (
                    <ChevronLeft className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
