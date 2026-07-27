'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/app-store'
import { useDoctors } from '@/hooks/use-api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Star, Search, Calendar, Users, Clock, Phone, Mail, Filter, Download, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { useSort, SortDirection } from '@/lib/use-sort'
import { exportToCSV } from '@/lib/csv-export'
import { toast } from 'sonner'
import type { Doctor } from '@/lib/mock-data'

const statusColors: Record<Doctor['status'], string> = {
  available: 'bg-green-500',
  busy: 'bg-amber-500',
  'off-duty': 'bg-gray-400',
  'on-leave': 'bg-blue-500',
}

const statusLabels: Record<Doctor['status'], { en: string; ar: string }> = {
  available: { en: 'Available', ar: 'متاح' },
  busy: { en: 'Busy', ar: 'مشغول' },
  'off-duty': { en: 'Off Duty', ar: 'غير متاح' },
  'on-leave': { en: 'On Leave', ar: 'في إجازة' },
}

export function DoctorsPage() {
  const { language, setSelectedDoctorId, setCurrentPage } = useAppStore()
  const isAr = language === 'ar'
  const { data: doctors = [], isLoading, isError, refetch } = useDoctors()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all')

  const filtered = doctors.filter((d: Record<string, unknown>) => {
    const matchSearch =
      (d.name as string).toLowerCase().includes(search.toLowerCase()) ||
      ((d.nameAr as string) || '').includes(search) ||
      (d.specialty as string).toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || d.status === statusFilter
    const matchSpecialty = specialtyFilter === 'all' || d.specialty === specialtyFilter
    return matchSearch && matchStatus && matchSpecialty
  })

  const specialties = [...new Set<string>(doctors.map((d: Record<string, unknown>) => d.specialty as string))]


  const { sortedData, sortKey, sortDir, toggleSort } = useSort(
    filtered as unknown as Record<string, unknown>[],
    { key: 'name' as const, direction: null as SortDirection }
  )

  const handleExport = () => {
    const csvData = sortedData.map(d => ({
      'Name': String((d as Record<string, unknown>).name),
      'Specialty': String((d as Record<string, unknown>).specialty),
      'Department': String((d as Record<string, unknown>).department),
      'Status': String((d as Record<string, unknown>).status),
      'Rating': String((d as Record<string, unknown>).rating),
      'Patients Today': String((d as Record<string, unknown>).patientsToday),
      'Experience': String((d as Record<string, unknown>).experience),
      'Phone': String((d as Record<string, unknown>).phone),
    })) as unknown as Record<string, unknown>[]
    exportToCSV(csvData, [
      { key: 'Name', label: 'Name' },
      { key: 'Specialty', label: 'Specialty' },
      { key: 'Department', label: 'Department' },
      { key: 'Status', label: 'Status' },
      { key: 'Rating', label: 'Rating' },
      { key: 'Patients Today', label: 'Patients Today' },
      { key: 'Experience', label: 'Experience (yrs)' },
      { key: 'Phone', label: 'Phone' },
    ], 'doctors-list')
    toast.success(isAr ? 'تم تصدير قائمة الأطباء بنجاح' : 'Doctors list exported successfully')
  }

  const handleDoctorClick = (doctor: Doctor) => {
    setSelectedDoctorId(doctor.id)
    setCurrentPage('doctor-detail')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAr ? 'الأطباء' : 'Doctors'}
          </h1>
          <p className="text-sm text-gray-500">
            {isAr ? 'إدارة وفريق الأطباء' : 'Manage doctor team & schedules'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={handleExport}>
            <Download className="w-3.5 h-3.5" />
            {isAr ? 'تصدير CSV' : 'Export CSV'}
          </Button>
          <Badge variant="outline" className="text-[#038387] border-[#038387]">
            {filtered.length} {isAr ? 'طبيب' : 'doctors'}
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder={isAr ? 'بحث عن طبيب...' : 'Search doctors...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder={isAr ? 'الحالة' : 'Status'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isAr ? 'الكل' : 'All Statuses'}</SelectItem>
            <SelectItem value="available">{isAr ? 'متاح' : 'Available'}</SelectItem>
            <SelectItem value="busy">{isAr ? 'مشغول' : 'Busy'}</SelectItem>
            <SelectItem value="off-duty">{isAr ? 'غير متاح' : 'Off Duty'}</SelectItem>
            <SelectItem value="on-leave">{isAr ? 'في إجازة' : 'On Leave'}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder={isAr ? 'التخصص' : 'Specialty'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isAr ? 'كل التخصصات' : 'All Specialties'}</SelectItem>
            {specialties.map((s: string) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Doctor Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {(sortedData as unknown as Doctor[]).map((doctor, index) => (
          <motion.div
            key={doctor.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card
              className="medical-card cursor-pointer"
              onClick={() => handleDoctorClick(doctor)}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <Avatar className="h-14 w-14">
                      <AvatarFallback className="bg-[#038387]/10 text-[#038387] font-semibold text-lg">
                        {doctor.name.split(' ').slice(-2).map((n) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white ${statusColors[doctor.status]}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {isAr && doctor.nameAr ? doctor.nameAr : doctor.name}
                    </h3>
                    <p className="text-sm text-[#038387] font-medium">{doctor.specialty}</p>
                    <p className="text-xs text-gray-500">{doctor.department}</p>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="mt-3">
                  <Badge
                    variant="secondary"
                    className={`${statusColors[doctor.status]}/15 text-gray-700 text-xs`}
                  >
                    <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${statusColors[doctor.status]}`} />
                    {statusLabels[doctor.status][language]}
                  </Badge>
                </div>

                {/* Stats Row */}
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      <span className="text-sm font-semibold">{doctor.rating}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {isAr ? 'التقييم' : 'Rating'}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#038387]" />
                      <span className="text-sm font-semibold">{doctor.patientsToday}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {isAr ? 'اليوم' : 'Today'}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gray-500" />
                      <span className="text-sm font-semibold">{doctor.experience}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {isAr ? 'سنوات خبرة' : 'Yrs Exp'}
                    </p>
                  </div>
                </div>

                {/* Schedule Preview */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {doctor.schedule.slice(0, 5).map((s) => (
                    <span
                      key={s.day}
                      className="inline-flex items-center gap-1 rounded-md bg-gray-50 px-2 py-0.5 text-[10px] text-gray-600"
                    >
                      <Calendar className="h-2.5 w-2.5" />
                      {s.day} {s.start}-{s.end}
                    </span>
                  ))}
                </div>

                {/* Contact Row */}
                <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {doctor.phone}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 text-gray-400"
        >
          <Users className="h-12 w-12 mb-3" />
          <p className="text-lg font-medium">{isAr ? 'لا توجد نتائج' : 'No doctors found'}</p>
          <p className="text-sm">{isAr ? 'حاول تغيير معايير البحث' : 'Try adjusting your search criteria'}</p>
        </motion.div>
      )}
    </div>
  )
}
