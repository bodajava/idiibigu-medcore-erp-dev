'use client'

import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { useAppStore } from '@/store/app-store'
import { mockAppointments, type Appointment } from '@/lib/mock-data'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Calendar,
  Clock,
  MapPin,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type ViewMode = 'week' | 'day'

const HOUR_HEIGHT = 80
const SLOT_HEIGHT = HOUR_HEIGHT / 2
const START_HOUR = 7
const END_HOUR = 21
const TOTAL_HOURS = END_HOUR - START_HOUR
const TOTAL_SLOTS = TOTAL_HOURS * 2
const TOTAL_GRID_HEIGHT = TOTAL_SLOTS * SLOT_HEIGHT

const TYPE_COLORS: Record<string, { bg: string; border: string; text: string; light: string }> = {
  consultation: { bg: 'bg-[#038387]', border: 'border-l-[#038387]', text: 'text-[#038387]', light: 'bg-[#038387]/8' },
  'follow-up': { bg: 'bg-blue-500', border: 'border-l-blue-500', text: 'text-blue-600', light: 'bg-blue-500/8' },
  emergency: { bg: 'bg-rose-500', border: 'border-l-rose-500', text: 'text-rose-600', light: 'bg-rose-500/8' },
  telemedicine: { bg: 'bg-violet-500', border: 'border-l-violet-500', text: 'text-violet-600', light: 'bg-violet-500/8' },
  lab: { bg: 'bg-cyan-500', border: 'border-l-cyan-500', text: 'text-cyan-600', light: 'bg-cyan-500/8' },
  imaging: { bg: 'bg-amber-500', border: 'border-l-amber-500', text: 'text-amber-600', light: 'bg-amber-500/8' },
}

const TYPE_LABELS_EN: Record<string, string> = {
  consultation: 'Consultation',
  'follow-up': 'Follow-up',
  emergency: 'Emergency',
  telemedicine: 'Telemedicine',
  lab: 'Lab Test',
  imaging: 'Imaging',
}

const TYPE_LABELS_AR: Record<string, string> = {
  consultation: 'استشارة',
  'follow-up': 'متابعة',
  emergency: 'طوارئ',
  telemedicine: 'عن بُعد',
  lab: 'مختبر',
  imaging: 'تصوير',
}

const DAY_NAMES_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_NAMES_AR = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد']

const MONTH_NAMES_EN = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]
const MONTH_NAMES_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
]

function getMonday(d: Date): Date {
  const date = new Date(d)
  const day = date.getDay()
  const diff = date.getDate() - day + (day === 0 ? -6 : 1)
  date.setDate(diff)
  date.setHours(0, 0, 0, 0)
  return date
}

function formatDateKey(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function formatHour(hour: number, isAr: boolean): string {
  const h = hour % 12 || 12
  const period = isAr ? (hour < 12 ? ' ص' : ' م') : (hour < 12 ? ' AM' : ' PM')
  return `${h}:00${period}`
}

function getDefaultWeekStart(): Date {
  const mockWeekStart = new Date(2025, 0, 13)
  const today = new Date()
  const todayMonday = getMonday(today)
  const todayKey = formatDateKey(todayMonday)
  const hasAppointmentsThisWeek = mockAppointments.some((a) => {
    const aptDate = new Date(a.date)
    const aptMonday = getMonday(aptDate)
    return formatDateKey(aptMonday) === todayKey
  })
  return hasAppointmentsThisWeek ? todayMonday : mockWeekStart
}

export function AppointmentCalendar() {
  const { language, setCurrentPage, setSelectedPatientId, openAppointmentDialog } = useAppStore()
  const isAr = language === 'ar'

  const [viewMode, setViewMode] = useState<ViewMode>('week')
  const [weekStart, setWeekStart] = useState<Date>(getDefaultWeekStart)
  const [selectedDay, setSelectedDay] = useState<Date>(weekStart)
  const [currentTime, setCurrentTime] = useState(new Date())
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768 && viewMode === 'week') {
        setViewMode('day')
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [viewMode])

  useEffect(() => {
    if (scrollRef.current) {
      const now = new Date()
      const currentMinutes = now.getHours() * 60 + now.getMinutes()
      const startMinutes = START_HOUR * 60
      if (currentMinutes >= startMinutes && currentMinutes <= END_HOUR * 60) {
        const scrollTop = ((currentMinutes - startMinutes) / 30) * SLOT_HEIGHT - 100
        scrollRef.current.scrollTop = Math.max(0, scrollTop)
      } else {
        scrollRef.current.scrollTop = ((8 - START_HOUR) / 0.5) * SLOT_HEIGHT - 20
      }
    }
  }, [weekStart, viewMode])

  const weekDays = useMemo(() => {
    const days: Date[] = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart)
      d.setDate(d.getDate() + i)
      days.push(d)
    }
    return days
  }, [weekStart])

  const appointmentsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {}
    mockAppointments.forEach((apt) => {
      if (!map[apt.date]) map[apt.date] = []
      map[apt.date].push(apt)
    })
    Object.values(map).forEach((apts) => {
      apts.sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time))
    })
    return map
  }, [])

  const goToPrevWeek = useCallback(() => {
    const newStart = new Date(weekStart)
    newStart.setDate(newStart.getDate() - 7)
    setWeekStart(newStart)
    setSelectedDay(new Date(newStart))
  }, [weekStart])

  const goToNextWeek = useCallback(() => {
    const newStart = new Date(weekStart)
    newStart.setDate(newStart.getDate() + 7)
    setWeekStart(newStart)
    setSelectedDay(new Date(newStart))
  }, [weekStart])

  const goToToday = useCallback(() => {
    const today = new Date()
    const monday = getMonday(today)
    setWeekStart(monday)
    setSelectedDay(new Date(today))
  }, [])

  const goToDay = useCallback(
    (day: Date) => {
      setSelectedDay(new Date(day))
      if (viewMode === 'week' && window.innerWidth < 768) {
        setViewMode('day')
      }
    },
    [viewMode]
  )

  const weekRangeLabel = useMemo(() => {
    const startDay = weekStart.getDate()
    const endDay = new Date(weekStart)
    endDay.setDate(endDay.getDate() + 6)
    const endDayNum = endDay.getDate()
    const startMonth = isAr ? MONTH_NAMES_AR[weekStart.getMonth()] : MONTH_NAMES_EN[weekStart.getMonth()]
    const endMonth = isAr ? MONTH_NAMES_AR[endDay.getMonth()] : MONTH_NAMES_EN[endDay.getMonth()]
    const year = weekStart.getFullYear()
    if (startMonth === endMonth) {
      return isAr
        ? `${startDay} - ${endDay} ${startMonth} ${year}`
        : `${startMonth} ${startDay} - ${endDay}, ${year}`
    }
    return isAr
      ? `${startDay} ${startMonth} - ${endDay} ${endMonth} ${year}`
      : `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`
  }, [weekStart, isAr])

  const currentTimePosition = useMemo(() => {
    const minutes = currentTime.getHours() * 60 + currentTime.getMinutes()
    const startMinutes = START_HOUR * 60
    if (minutes < startMinutes || minutes > END_HOUR * 60) return null
    return ((minutes - startMinutes) / 30) * SLOT_HEIGHT
  }, [currentTime])

  const checkIsToday = (day: Date) => {
    const today = new Date()
    return (
      day.getDate() === today.getDate() &&
      day.getMonth() === today.getMonth() &&
      day.getFullYear() === today.getFullYear()
    )
  }

  const isCurrentWeek = () => {
    const today = new Date()
    const todayMonday = getMonday(today)
    return formatDateKey(todayMonday) === formatDateKey(weekStart)
  }

  const handleAppointmentClick = (apt: Appointment) => {
    setSelectedPatientId(apt.patientId)
    setCurrentPage('patient-detail')
  }

  const timeLabels = useMemo(() => {
    const labels: number[] = []
    for (let h = START_HOUR; h <= END_HOUR; h++) {
      labels.push(h)
    }
    return labels
  }, [])

  const computeEndTime = (time: string, duration: number) => {
    const startMinutes = timeToMinutes(time)
    const totalMins = startMinutes + duration
    const endH = Math.floor(totalMins / 60)
    const endM = totalMins % 60
    return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`
  }

  const renderDayColumn = (day: Date, compact: boolean) => {
    const dateKey = formatDateKey(day)
    const appointments = appointmentsByDate[dateKey] || []
    const dayIndex = (day.getDay() + 6) % 7
    const dayName = isAr ? DAY_NAMES_AR[dayIndex] : DAY_NAMES_EN[dayIndex]
    const dayNum = day.getDate()
    const today = checkIsToday(day)
    const showCurrentTimeLine = today && currentTimePosition !== null

    return (
      <div
        className={`flex flex-col flex-1 min-w-0 border-x border-border/40 ${today ? 'bg-[#038387]/[0.02]' : ''}`}
      >
        <div
          className={`flex flex-col items-center py-2 px-1 border-b border-border/60 shrink-0 ${
            today ? 'bg-[#038387]/10' : 'bg-muted/30'
          }`}
        >
          <span
            className={`text-[11px] font-medium uppercase tracking-wide ${
              today ? 'text-[#038387]' : 'text-muted-foreground'
            }`}
          >
            {dayName}
          </span>
          <span
            className={`text-lg font-bold leading-tight mt-0.5 ${
              today
                ? 'bg-[#038387] text-white w-7 h-7 rounded-full flex items-center justify-center text-sm'
                : 'text-foreground'
            }`}
          >
            {dayNum}
          </span>
        </div>

        <div className="relative flex-1">
          {Array.from({ length: TOTAL_SLOTS + 1 }, (_, i) => (
            <div
              key={i}
              className="absolute left-0 right-0 border-t border-border/30"
              style={{ top: i * SLOT_HEIGHT }}
            />
          ))}

          {Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => (
            <div
              key={`hour-${i}`}
              className="absolute left-0 right-0 border-t border-border/60"
              style={{ top: i * HOUR_HEIGHT }}
            />
          ))}

          <AnimatePresence mode="popLayout">
            {appointments.map((apt) => {
              const startMinutes = timeToMinutes(apt.time)
              const top = ((startMinutes - START_HOUR * 60) / 30) * SLOT_HEIGHT
              const height = (apt.duration / 30) * SLOT_HEIGHT
              const colors = TYPE_COLORS[apt.type] || TYPE_COLORS.consultation
              const typeLabels = isAr ? TYPE_LABELS_AR : TYPE_LABELS_EN
              const endTime = computeEndTime(apt.time, apt.duration)

              return (
                <motion.div
                  key={apt.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, type: 'spring', stiffness: 300, damping: 25 }}
                  className={`absolute left-0.5 right-0.5 rounded-md border-l-[3px] ${colors.border} ${colors.light} overflow-hidden cursor-pointer group hover:shadow-md transition-shadow z-10`}
                  style={{
                    top: `${top + 1}px`,
                    height: `${Math.max(height - 2, 16)}px`,
                  }}
                  onClick={() => handleAppointmentClick(apt)}
                >
                  <TooltipProvider delayDuration={200}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="p-1.5 h-full flex flex-col justify-start">
                          {(!compact || height >= 36) && (
                            <p className={`text-[10px] font-semibold ${colors.text} leading-tight truncate`}>
                              {apt.patientName}
                            </p>
                          )}
                          {(!compact || height >= 56) && (
                            <p className="text-[9px] text-muted-foreground leading-tight truncate">
                              {apt.doctorName.replace('Dr. ', '')}
                            </p>
                          )}
                          {(!compact || height >= 72) && (
                            <p className="text-[9px] text-muted-foreground/70 leading-tight truncate mt-0.5">
                              {apt.time} - {endTime}
                            </p>
                          )}
                          {compact && height < 36 && (
                            <p className={`text-[9px] font-medium ${colors.text} leading-tight truncate`}>
                              {apt.time}
                            </p>
                          )}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side={isAr ? 'left' : 'right'} className="max-w-[220px]">
                        <div className="space-y-1">
                          <p className="font-semibold text-sm">{apt.patientName}</p>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {apt.time} - {endTime} ({apt.duration}min)
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {apt.room}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={`border-0 text-[10px] h-5 ${colors.bg} text-white`}>
                              {typeLabels[apt.type] || apt.type}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground">{apt.doctorSpecialty}</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground/80 italic">{apt.notes}</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {showCurrentTimeLine && (
            <div
              className="absolute left-0 right-0 z-20 pointer-events-none"
              style={{ top: `${currentTimePosition}px` }}
            >
              <div className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-red-500 -ml-1 shrink-0" />
                <div className="flex-1 h-[2px] bg-red-500" />
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* View Toggle */}
          <div className="flex items-center bg-muted/60 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('week')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'week'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              {isAr ? 'أسبوع' : 'Week'}
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'day'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {isAr ? 'يوم' : 'Day'}
            </button>
          </div>

          <div className="w-px h-6 bg-border hidden sm:block" />

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={goToPrevWeek}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant={isCurrentWeek() ? 'default' : 'outline'}
              size="sm"
              className={`h-7 text-xs px-2.5 ${isCurrentWeek() ? 'bg-[#038387] hover:bg-[#038387]/90 text-white' : ''}`}
              onClick={goToToday}
            >
              {isAr ? 'اليوم' : 'Today'}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={goToNextWeek}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <AnimatePresence mode="wait">
            <motion.span
              key={formatDateKey(weekStart)}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.15 }}
              className="text-sm font-semibold text-foreground min-w-[180px] text-center"
            >
              {weekRangeLabel}
            </motion.span>
          </AnimatePresence>
        </div>

        <Button
          size="sm"
          className="h-8 text-xs gap-1.5 bg-[#038387] hover:bg-[#038387]/90 text-white"
          onClick={openAppointmentDialog}
        >
          <Plus className="w-3.5 h-3.5" />
          {isAr ? 'موعد جديد' : 'New Appointment'}
        </Button>
      </div>

      {/* Calendar Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, x: viewMode === 'day' ? (isAr ? 20 : -20) : (isAr ? -20 : 20) }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: viewMode === 'day' ? (isAr ? -20 : 20) : (isAr ? 20 : -20) }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="border rounded-xl overflow-hidden bg-background shadow-sm"
        >
          {viewMode === 'week' ? (
            <div className="flex flex-col h-[700px]">
              <div className="flex flex-1 min-h-0">
                <div className="w-14 shrink-0 border-r border-border/60 bg-muted/20">
                  <div className="h-[52px] border-b border-border/60" />
                  <div className="relative" style={{ height: `${TOTAL_GRID_HEIGHT}px` }}>
                    {timeLabels.map((hour) => (
                      <div
                        key={hour}
                        className="absolute text-[10px] text-muted-foreground font-medium -top-2"
                        style={{ top: `${(hour - START_HOUR) * HOUR_HEIGHT}px` }}
                      >
                        {formatHour(hour, isAr)}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-1 min-w-0">
                  <div ref={scrollRef} className="flex flex-1 overflow-y-auto overflow-x-hidden">
                    <div className="flex flex-1" style={{ minHeight: `${TOTAL_GRID_HEIGHT + 52}px` }}>
                      {weekDays.map((day) => renderDayColumn(day, true))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-[700px]">
              <div className="border-b border-border/60 bg-muted/30 px-4 py-3 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                      checkIsToday(selectedDay)
                        ? 'bg-[#038387] text-white'
                        : 'bg-muted text-foreground'
                    }`}
                  >
                    {selectedDay.getDate()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      {isAr
                        ? `${DAY_NAMES_AR[(selectedDay.getDay() + 6) % 7]}، ${selectedDay.getDate()} ${MONTH_NAMES_AR[selectedDay.getMonth()]} ${selectedDay.getFullYear()}`
                        : `${DAY_NAMES_EN[(selectedDay.getDay() + 6) % 7]}, ${MONTH_NAMES_EN[selectedDay.getMonth()]} ${selectedDay.getDate()}, ${selectedDay.getFullYear()}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {appointmentsByDate[formatDateKey(selectedDay)]?.length || 0}{' '}
                      {isAr ? 'مواعيد' : 'appointments'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {weekDays.map((day) => {
                    const isSelected = formatDateKey(day) === formatDateKey(selectedDay)
                    const isDayToday = checkIsToday(day)
                    const hasApts = (appointmentsByDate[formatDateKey(day)]?.length || 0) > 0
                    return (
                      <button
                        key={formatDateKey(day)}
                        onClick={() => goToDay(day)}
                        className={`flex flex-col items-center px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all relative ${
                          isSelected
                            ? 'bg-[#038387] text-white'
                            : isDayToday
                              ? 'text-[#038387] bg-[#038387]/10'
                              : 'text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        {isAr ? DAY_NAMES_AR[(day.getDay() + 6) % 7] : DAY_NAMES_EN[(day.getDay() + 6) % 7]}
                        <span className="text-xs font-bold mt-0.5">{day.getDate()}</span>
                        {hasApts && !isSelected && (
                          <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#038387]" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-1 min-h-0">
                <div className="w-16 shrink-0 border-r border-border/60 bg-muted/20">
                  <div className="overflow-y-auto h-full">
                    <div className="relative" style={{ height: `${TOTAL_GRID_HEIGHT}px` }}>
                      {timeLabels.map((hour) => (
                        <div
                          key={hour}
                          className="absolute text-[11px] text-muted-foreground font-medium -top-2.5 pr-3 text-right"
                          style={{ top: `${(hour - START_HOUR) * HOUR_HEIGHT}px` }}
                        >
                          {formatHour(hour, isAr)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="overflow-y-auto h-full" ref={scrollRef}>
                    <div className="relative" style={{ height: `${TOTAL_GRID_HEIGHT}px` }}>
                      {Array.from({ length: TOTAL_SLOTS + 1 }, (_, i) => (
                        <div
                          key={i}
                          className={`absolute left-0 right-0 ${i % 2 === 0 ? 'border-t border-border/50' : 'border-t border-border/20'}`}
                          style={{ top: i * SLOT_HEIGHT }}
                        />
                      ))}

                      <AnimatePresence mode="popLayout">
                        {(appointmentsByDate[formatDateKey(selectedDay)] || []).map((apt) => {
                          const startMinutes = timeToMinutes(apt.time)
                          const top = ((startMinutes - START_HOUR * 60) / 30) * SLOT_HEIGHT
                          const height = (apt.duration / 30) * SLOT_HEIGHT
                          const colors = TYPE_COLORS[apt.type] || TYPE_COLORS.consultation
                          const typeLabels = isAr ? TYPE_LABELS_AR : TYPE_LABELS_EN
                          const endTime = computeEndTime(apt.time, apt.duration)

                          return (
                            <motion.div
                              key={apt.id}
                              initial={{ opacity: 0, scale: 0.95, y: 5 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -5 }}
                              transition={{ duration: 0.2, type: 'spring', stiffness: 300, damping: 25 }}
                              className={`absolute left-1 right-1 rounded-lg border-l-[4px] ${colors.border} ${colors.light} overflow-hidden cursor-pointer group hover:shadow-lg transition-all hover:brightness-105 z-10`}
                              style={{
                                top: `${top + 1}px`,
                                height: `${Math.max(height - 2, 20)}px`,
                              }}
                              onClick={() => handleAppointmentClick(apt)}
                            >
                              <div className="p-2 h-full flex flex-col justify-start">
                                <div className="flex items-start justify-between gap-1">
                                  <div className="min-w-0 flex-1">
                                    <p className={`text-xs font-semibold ${colors.text} leading-tight truncate`}>
                                      {apt.patientName}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground leading-tight truncate mt-0.5">
                                      {apt.doctorName}
                                    </p>
                                  </div>
                                  <Badge
                                    className={`border-0 text-[9px] h-4 px-1.5 shrink-0 ${colors.bg} text-white`}
                                  >
                                    {typeLabels[apt.type] || apt.type}
                                  </Badge>
                                </div>
                                {height >= 60 && (
                                  <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
                                    <span className="flex items-center gap-0.5">
                                      <Clock className="w-2.5 h-2.5" />
                                      {apt.time} - {endTime}
                                    </span>
                                    <span className="flex items-center gap-0.5">
                                      <MapPin className="w-2.5 h-2.5" />
                                      {apt.room}
                                    </span>
                                  </div>
                                )}
                                {height >= 80 && (
                                  <p className="text-[10px] text-muted-foreground/70 mt-1 truncate">
                                    {apt.notes}
                                  </p>
                                )}
                              </div>
                            </motion.div>
                          )
                        })}
                      </AnimatePresence>

                      {checkIsToday(selectedDay) && currentTimePosition !== null && (
                        <div
                          className="absolute left-0 right-0 z-20 pointer-events-none"
                          style={{ top: `${currentTimePosition}px` }}
                        >
                          <div className="flex items-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-1 shrink-0 ring-2 ring-red-500/30" />
                            <div className="flex-1 h-[2px] bg-red-500" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap px-1">
        <span className="text-[11px] text-muted-foreground font-medium">
          {isAr ? 'أنواع المواعيد:' : 'Appointment Types:'}
        </span>
        {(Object.keys(TYPE_COLORS) as Array<keyof typeof TYPE_COLORS>).map((type) => {
          const colors = TYPE_COLORS[type]
          const typeLabels = isAr ? TYPE_LABELS_AR : TYPE_LABELS_EN
          return (
            <div key={type} className="flex items-center gap-1.5">
              <div className={`w-2.5 h-2.5 rounded-sm ${colors.bg}`} />
              <span className="text-[11px] text-muted-foreground">{typeLabels[type]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
