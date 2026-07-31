'use client'

import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { useAppStore } from '@/store/app-store'
import { useAppointments, useDoctors } from '@/hooks/use-api'
import type { AppointmentReadDto } from '@/lib/contracts/appointments'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Calendar,
  Clock,
  MapPin,
  User,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type ViewMode = 'week' | 'day'

const HOUR_HEIGHT = 64
const SLOT_HEIGHT = HOUR_HEIGHT / 2
const START_HOUR = 8
const END_HOUR = 18
const TOTAL_HOURS = END_HOUR - START_HOUR
const TOTAL_SLOTS = TOTAL_HOURS * 2
const TOTAL_GRID_HEIGHT = TOTAL_SLOTS * SLOT_HEIGHT

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string; light: string }> = {
  scheduled: { bg: 'bg-[#038387]', border: 'border-l-[#038387]', text: 'text-[#038387]', light: 'bg-[#038387]/10' },
  waiting: { bg: 'bg-sky-500', border: 'border-l-sky-500', text: 'text-sky-600', light: 'bg-sky-500/10' },
  'in-progress': { bg: 'bg-amber-500', border: 'border-l-amber-500', text: 'text-amber-600', light: 'bg-amber-500/10' },
  completed: { bg: 'bg-emerald-500', border: 'border-l-emerald-500', text: 'text-emerald-600', light: 'bg-emerald-500/10' },
  cancelled: { bg: 'bg-rose-500', border: 'border-l-rose-500', text: 'text-rose-600', light: 'bg-rose-500/10' },
  'no-show': { bg: 'bg-gray-400', border: 'border-l-gray-400', text: 'text-gray-500', light: 'bg-gray-400/10' },
}

type StatusColors = { bg: string; border: string; text: string; light: string }

const DEFAULT_STATUS_COLORS: StatusColors = {
  bg: 'bg-[#038387]',
  border: 'border-l-[#038387]',
  text: 'text-[#038387]',
  light: 'bg-[#038387]/10',
}

function statusColors(status: string): StatusColors {
  return STATUS_COLORS[status] ?? DEFAULT_STATUS_COLORS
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
  consultation: '\u0627\u0633\u062a\u0634\u0627\u0631\u0629',
  'follow-up': '\u0645\u062a\u0627\u0628\u0639\u0629',
  emergency: '\u0637\u0648\u0627\u0631\u0626',
  telemedicine: '\u0639\u0646 \u0628\u064f\u0639\u062f',
  lab: '\u0645\u062e\u062a\u0628\u0631',
  imaging: '\u062a\u0635\u0648\u064a\u0631',
}

const STATUS_LABELS_EN: Record<string, string> = {
  scheduled: 'Scheduled',
  waiting: 'Waiting',
  'in-progress': 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  'no-show': 'No Show',
}
const STATUS_LABELS_AR: Record<string, string> = {
  scheduled: '\u0645\u062c\u062f\u0648\u0644',
  waiting: '\u0627\u0646\u062a\u0638\u0627\u0631',
  'in-progress': '\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u0646\u0641\u064a\u0630',
  completed: '\u0645\u0643\u062a\u0645\u0644',
  cancelled: '\u0645\u0644\u063a\u064a',
  'no-show': '\u0644\u0645 \u064a\u062d\u0636\u0631',
}

const DAY_NAMES_EN = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const DAY_NAMES_AR = ['\u0627\u0644\u0625\u062b\u0646\u064a\u0646','\u0627\u0644\u062b\u0644\u0627\u062b\u0627\u0621','\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621','\u0627\u0644\u062e\u0645\u064a\u0633','\u0627\u0644\u062c\u0645\u0639\u0629','\u0627\u0644\u0633\u0628\u062a','\u0627\u0644\u0623\u062d\u062f']
const MONTH_NAMES_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const MONTH_NAMES_AR = ['\u064a\u0646\u0627\u064a\u0631','\u0641\u0628\u0631\u0627\u064a\u0631','\u0645\u0627\u0631\u0633','\u0623\u0628\u0631\u064a\u0644','\u0645\u0627\u064a\u0648','\u064a\u0648\u0646\u064a\u0648','\u064a\u0648\u0644\u064a\u0648','\u0623\u063a\u0633\u0637\u0633','\u0633\u0628\u062a\u0645\u0628\u0631','\u0623\u0643\u062a\u0648\u0628\u0631','\u0646\u0648\u0641\u0645\u0628\u0631','\u062f\u064a\u0633\u0645\u0628\u0631']

function getMonday(d: Date): Date {
  const date = new Date(d)
  const day = date.getDay()
  const diff = date.getDate() - day + (day === 0 ? -6 : 1)
  date.setDate(diff)
  date.setHours(0, 0, 0, 0)
  return date
}

function formatDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function timeToMinutes(time: string): number {
  const parts = time.split(':')
  const hour = parts[0] !== undefined ? Number(parts[0]) : NaN
  const min = parts[1] !== undefined ? Number(parts[1]) : NaN
  if (Number.isNaN(hour) || Number.isNaN(min)) return 0
  return hour * 60 + min
}

function formatHour(hour: number, isAr: boolean): string {
  const h = hour % 12 || 12
  const period = isAr ? (hour < 12 ? ' \u0635' : ' \u0645') : (hour < 12 ? ' AM' : ' PM')
  return `${h}:00${period}`
}

function computeEndTime(time: string, duration: number): string {
  const startMin = timeToMinutes(time)
  const totalMin = startMin + duration
  const endH = Math.floor(totalMin / 60)
  const endM = totalMin % 60
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`
}

function getDefaultWeekStart(): Date {
  return getMonday(new Date())
}

function checkIsToday(day: Date): boolean {
  const today = new Date()
  return day.getDate() === today.getDate() && day.getMonth() === today.getMonth() && day.getFullYear() === today.getFullYear()
}

function getDayIndex(day: Date): number {
  return (day.getDay() + 6) % 7
}

export function AppointmentCalendar() {
  const { language, setCurrentPage, setSelectedPatientId, openAppointmentDialog, dir } = useAppStore()
  const isAr = language === 'ar'

  const { data: allAppointments = [] } = useAppointments()
  const { data: doctors = [] } = useDoctors()

  const [viewMode, setViewMode] = useState<ViewMode>('week')
  const [weekStart, setWeekStart] = useState<Date>(getDefaultWeekStart)
  const [selectedDay, setSelectedDay] = useState<Date>(() => new Date(getDefaultWeekStart()))
  const [currentTime, setCurrentTime] = useState(new Date())
  const [doctorFilter, setDoctorFilter] = useState<string>('all')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768 && viewMode === 'week') setViewMode('day')
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [viewMode])

  useEffect(() => {
    if (!scrollRef.current) return
    const now = new Date()
    const currentMin = now.getHours() * 60 + now.getMinutes()
    const startMin = START_HOUR * 60
    if (currentMin >= startMin && currentMin <= END_HOUR * 60) {
      scrollRef.current.scrollTop = ((currentMin - startMin) / 30) * SLOT_HEIGHT - 100
    } else {
      scrollRef.current.scrollTop = 0
    }
  }, [weekStart, viewMode])

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart)
      d.setDate(d.getDate() + i)
      return d
    })
  }, [weekStart])

  const appointmentsByDate = useMemo(() => {
    const map: Record<string, AppointmentReadDto[]> = {}
    const filtered = doctorFilter === 'all' ? allAppointments : allAppointments.filter((a) => a.doctorId === doctorFilter)
    filtered.forEach((apt) => {
      const existing = map[apt.date]
      if (existing !== undefined) {
        existing.push(apt)
      } else {
        map[apt.date] = [apt]
      }
    })
    Object.values(map).forEach((apts) => apts.sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time)))
    return map
  }, [doctorFilter, allAppointments])

  const currentTimePosition = useMemo(() => {
    const min = currentTime.getHours() * 60 + currentTime.getMinutes()
    const startMin = START_HOUR * 60
    if (min < startMin || min > END_HOUR * 60) return null
    return ((min - startMin) / 30) * SLOT_HEIGHT
  }, [currentTime])

  const weekRangeLabel = useMemo(() => {
    const startDay = weekStart.getDate()
    const endDay = new Date(weekStart)
    endDay.setDate(endDay.getDate() + 6)
    const endDayNum = endDay.getDate()
    const startMonth = isAr ? MONTH_NAMES_AR[weekStart.getMonth()] : MONTH_NAMES_EN[weekStart.getMonth()]
    const endMonth = isAr ? MONTH_NAMES_AR[endDay.getMonth()] : MONTH_NAMES_EN[endDay.getMonth()]
    const year = weekStart.getFullYear()
    if (startMonth === endMonth) {
      return isAr ? `${startDay} - ${endDayNum} ${startMonth} ${year}` : `${startMonth} ${startDay} - ${endDayNum}, ${year}`
    }
    return isAr ? `${startDay} ${startMonth} - ${endDayNum} ${endMonth} ${year}` : `${startMonth} ${startDay} - ${endMonth} ${endDayNum}, ${year}`
  }, [weekStart, isAr])

  const goToPrevWeek = useCallback(() => {
    const s = new Date(weekStart)
    s.setDate(s.getDate() - 7)
    setWeekStart(s)
    setSelectedDay(new Date(s))
  }, [weekStart])

  const goToNextWeek = useCallback(() => {
    const s = new Date(weekStart)
    s.setDate(s.getDate() + 7)
    setWeekStart(s)
    setSelectedDay(new Date(s))
  }, [weekStart])

  const goToToday = useCallback(() => {
    const today = new Date()
    setWeekStart(getMonday(today))
    setSelectedDay(new Date(today))
  }, [])

  const isCurrentWeek = useMemo(() => {
    const today = new Date()
    return formatDateKey(getMonday(today)) === formatDateKey(weekStart)
  }, [weekStart])

  const handleAppointmentClick = (apt: AppointmentReadDto) => {
    setSelectedPatientId(apt.patientId)
    setCurrentPage('patient-detail')
  }

  const handleSlotClick = () => {
    openAppointmentDialog()
  }

  const timeLabels = useMemo(() => Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => START_HOUR + i), [])

  const renderAppointmentBlock = (apt: AppointmentReadDto, compact: boolean, idx: number) => {
    const startMin = timeToMinutes(apt.time)
    const top = ((startMin - START_HOUR * 60) / 30) * SLOT_HEIGHT
    const height = (apt.duration / 30) * SLOT_HEIGHT
    const colors = statusColors(apt.status)
    const typeLabels = isAr ? TYPE_LABELS_AR : TYPE_LABELS_EN
    const statusLabels = isAr ? STATUS_LABELS_AR : STATUS_LABELS_EN
    const endTime = computeEndTime(apt.time, apt.duration)

    return (
      <motion.div
        key={apt.id}
        initial={{ opacity: 0, scale: 0.92, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.2, type: 'spring', stiffness: 350, damping: 28, delay: idx * 0.03 }}
        className={`absolute left-0.5 right-0.5 rounded-lg border-l-[3px] ${colors.border} ${colors.light} overflow-hidden cursor-pointer group hover:shadow-md transition-shadow z-10`}
        style={{ top: `${top + 1}px`, height: `${Math.max(height - 2, 18)}px` }}
        onClick={() => handleAppointmentClick(apt)}
      >
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="p-1.5 h-full flex flex-col justify-start">
                {(!compact || height >= 36) && (
                  <p className={`text-[10px] font-semibold ${colors.text} leading-tight truncate`}>{apt.patientName}</p>
                )}
                {(!compact || height >= 56) && (
                  <p className="text-[9px] text-muted-foreground leading-tight truncate">{apt.doctorName.replace('Dr. ', '')}</p>
                )}
                {(!compact || height >= 72) && (
                  <p className="text-[9px] text-muted-foreground/70 leading-tight truncate mt-0.5">{apt.time} - {endTime}</p>
                )}
                {compact && height < 36 && (
                  <p className={`text-[9px] font-medium ${colors.text} leading-tight truncate`}>{apt.time}</p>
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent side={isAr ? 'left' : 'right'} className="max-w-[240px]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-sm">{apt.patientName}</p>
                  <Badge className={`border-0 text-[9px] h-4 px-1.5 ${colors.bg} text-white`}>{statusLabels[apt.status] || apt.status}</Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <User className="w-3 h-3" />{apt.doctorName}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />{apt.time} - {endTime} ({apt.duration}min)
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />{apt.room}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className="border-0 text-[9px] h-4 px-1.5 bg-[#038387]/10 text-[#038387]">{typeLabels[apt.type] || apt.type}</Badge>
                  <span className="text-[10px] text-muted-foreground">{apt.doctorSpecialty}</span>
                </div>
                {apt.notes && <p className="text-[11px] text-muted-foreground/70 italic pt-1 border-t border-border/40">{apt.notes}</p>}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </motion.div>
    )
  }

  const renderDayColumn = (day: Date, compact: boolean) => {
    const dateKey = formatDateKey(day)
    const appointments = appointmentsByDate[dateKey] || []
    const dayIdx = getDayIndex(day)
    const dayName = isAr ? DAY_NAMES_AR[dayIdx] : DAY_NAMES_EN[dayIdx]
    const dayNum = day.getDate()
    const today = checkIsToday(day)
    const showCurrentTimeLine = today && currentTimePosition !== null

    return (
      <div className={`flex flex-col flex-1 min-w-0 border-x border-border/30 ${today ? 'bg-[#038387]/[0.015]' : ''}`}>
        <div className={`flex flex-col items-center py-2 px-1 border-b border-border/50 shrink-0 transition-colors ${today ? 'bg-[#038387]/8' : 'bg-muted/20'}`}>
          <span className={`text-[11px] font-medium uppercase tracking-wider ${today ? 'text-[#038387]' : 'text-muted-foreground'}`}>{dayName}</span>
          <span className={`text-base font-bold leading-tight mt-0.5 rounded-full w-7 h-7 flex items-center justify-center text-sm transition-colors ${today ? 'bg-[#038387] text-white' : 'text-foreground'}`}>{dayNum}</span>
        </div>
        <div className="relative flex-1">
          {Array.from({ length: TOTAL_SLOTS + 1 }, (_, i) => (
            <div key={`half-${i}`} className={`absolute left-0 right-0 ${i % 2 === 0 ? 'border-t border-border/50' : 'border-t border-border/20'}`} style={{ top: i * SLOT_HEIGHT }} />
          ))}
          <AnimatePresence mode="popLayout">
            {appointments.map((apt, idx) => renderAppointmentBlock(apt, compact, idx))}
          </AnimatePresence>
          {showCurrentTimeLine && (
            <div className="absolute left-0 right-0 z-20 pointer-events-none" style={{ top: `${currentTimePosition}px` }}>
              <div className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-rose-500 -ml-1 shrink-0 ring-2 ring-rose-500/30" />
                <div className="flex-1 h-[2px] bg-rose-500" />
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderDayView = () => {
    const dateKey = formatDateKey(selectedDay)
    const appointments = appointmentsByDate[dateKey] || []
    const today = checkIsToday(selectedDay)
    const showCurrentTimeLine = today && currentTimePosition !== null
    const dayIdx = getDayIndex(selectedDay)

    return (
      <div className="flex flex-col h-[700px]">
        <div className="border-b border-border/50 bg-muted/20 px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${today ? 'bg-[#038387] text-white' : 'bg-muted text-foreground'}`}>{selectedDay.getDate()}</div>
            <div>
              <p className="text-sm font-semibold">
                {isAr
                  ? `${DAY_NAMES_AR[dayIdx]}, ${selectedDay.getDate()} ${MONTH_NAMES_AR[selectedDay.getMonth()]} ${selectedDay.getFullYear()}`
                  : `${DAY_NAMES_EN[dayIdx]}, ${MONTH_NAMES_EN[selectedDay.getMonth()]} ${selectedDay.getDate()}, ${selectedDay.getFullYear()}`}
              </p>
              <p className="text-xs text-muted-foreground">{appointments.length} {isAr ? '\u0645\u0648\u0627\u0639\u064a\u062f' : 'appointments'}</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1">
            {weekDays.map((day) => {
              const isSelected = formatDateKey(day) === dateKey
              const isDayToday = checkIsToday(day)
              const hasApts = (appointmentsByDate[formatDateKey(day)]?.length || 0) > 0
              return (
                <button
                  key={formatDateKey(day)}
                  onClick={() => setSelectedDay(new Date(day))}
                  className={`flex flex-col items-center px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all relative ${isSelected ? 'bg-[#038387] text-white' : isDayToday ? 'text-[#038387] bg-[#038387]/10' : 'text-muted-foreground hover:bg-muted'}`}
                >
                  {isAr ? DAY_NAMES_AR[getDayIndex(day)] : DAY_NAMES_EN[getDayIndex(day)]}
                  <span className="text-xs font-bold mt-0.5">{day.getDate()}</span>
                  {hasApts && !isSelected && <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#038387]" />}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex flex-1 min-h-0">
          <div className="w-16 shrink-0 border-r border-border/50 bg-muted/20">
            <div className="overflow-y-auto h-full">
              <div className="relative" style={{ height: `${TOTAL_GRID_HEIGHT}px` }}>
                {timeLabels.map((hour) => (
                  <div key={hour} className="absolute text-[11px] text-muted-foreground font-medium -top-2.5 text-right pr-3" style={{ top: `${(hour - START_HOUR) * HOUR_HEIGHT}px` }}>{formatHour(hour, isAr)}</div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="overflow-y-auto h-full" ref={scrollRef}>
              <div className="relative" style={{ height: `${TOTAL_GRID_HEIGHT}px` }}>
                {Array.from({ length: TOTAL_SLOTS + 1 }, (_, i) => (
                  <div key={`dhalf-${i}`} className={`absolute left-0 right-0 ${i % 2 === 0 ? 'border-t border-border/50' : 'border-t border-border/20'}`} style={{ top: i * SLOT_HEIGHT }} />
                ))}
                {Array.from({ length: TOTAL_HOURS }, (_, i) => (
                  <div
                    key={`slot-${i}`}
                    className="absolute left-1 right-1 hover:bg-[#038387]/5 transition-colors cursor-pointer rounded-sm"
                    style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                    onClick={handleSlotClick}
                  />
                ))}
                <AnimatePresence mode="popLayout">
                  {appointments.map((apt, idx) => {
                    const startMin = timeToMinutes(apt.time)
                    const top = ((startMin - START_HOUR * 60) / 30) * SLOT_HEIGHT
                    const height = (apt.duration / 30) * SLOT_HEIGHT
                    const colors = statusColors(apt.status)
                    const typeLabels = isAr ? TYPE_LABELS_AR : TYPE_LABELS_EN
                    const statusLabels = isAr ? STATUS_LABELS_AR : STATUS_LABELS_EN
                    const endTime = computeEndTime(apt.time, apt.duration)

                    return (
                      <motion.div
                        key={apt.id}
                        initial={{ opacity: 0, scale: 0.95, y: 5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -5 }}
                        transition={{ duration: 0.2, type: 'spring', stiffness: 300, damping: 25, delay: idx * 0.04 }}
                        className={`absolute left-1 right-1 rounded-lg border-l-[4px] ${colors.border} ${colors.light} overflow-hidden cursor-pointer group hover:shadow-lg transition-all hover:brightness-105 z-10`}
                        style={{ top: `${top + 1}px`, height: `${Math.max(height - 2, 22)}px` }}
                        onClick={() => handleAppointmentClick(apt)}
                      >
                        <div className="p-2 h-full flex flex-col justify-start">
                          <div className="flex items-start justify-between gap-1">
                            <div className="min-w-0 flex-1">
                              <p className={`text-xs font-semibold ${colors.text} leading-tight truncate`}>{apt.patientName}</p>
                              <p className="text-[11px] text-muted-foreground leading-tight truncate mt-0.5">{apt.doctorName}</p>
                            </div>
                            <Badge className={`border-0 text-[9px] h-4 px-1.5 shrink-0 ${colors.bg} text-white`}>{statusLabels[apt.status] || apt.status}</Badge>
                          </div>
                          {height >= 60 && (
                            <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                              <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />{apt.time} - {endTime}</span>
                              <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" />{apt.room}</span>
                            </div>
                          )}
                          {height >= 80 && (
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className="border-0 text-[9px] h-4 px-1.5 bg-[#038387]/10 text-[#038387]">{typeLabels[apt.type] || apt.type}</Badge>
                              {apt.notes && <p className="text-[10px] text-muted-foreground/60 truncate">{apt.notes}</p>}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
                {showCurrentTimeLine && (
                  <div className="absolute left-0 right-0 z-20 pointer-events-none" style={{ top: `${currentTimePosition}px` }}>
                    <div className="flex items-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500 -ml-1 shrink-0 ring-2 ring-rose-500/30" />
                      <div className="flex-1 h-[2px] bg-rose-500" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderWeekView = () => (
    <div className="flex flex-col h-[700px]">
      <div className="flex flex-1 min-h-0">
        <div className="w-14 shrink-0 border-r border-border/50 bg-muted/20">
          <div className="h-[52px] border-b border-border/50" />
          <div className="relative" style={{ height: `${TOTAL_GRID_HEIGHT}px` }}>
            {timeLabels.map((hour) => (
              <div key={hour} className="absolute text-[10px] text-muted-foreground font-medium -top-2 text-right pr-2" style={{ top: `${(hour - START_HOUR) * HOUR_HEIGHT}px` }}>{formatHour(hour, isAr)}</div>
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
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-muted/60 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('week')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === 'week' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              {isAr ? '\u0623\u0633\u0628\u0648\u0639' : 'Week'}
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === 'day' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {isAr ? '\u064a\u0648\u0645' : 'Day'}
            </button>
          </div>
          <div className="w-px h-6 bg-border hidden sm:block" />
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={dir === 'rtl' ? goToNextWeek : goToPrevWeek}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant={isCurrentWeek ? 'default' : 'outline'}
              size="sm"
              className={`h-7 text-xs px-2.5 ${isCurrentWeek ? 'bg-[#038387] hover:bg-[#038387]/90 text-white' : ''}`}
              onClick={goToToday}
            >
              {isAr ? '\u0627\u0644\u064a\u0648\u0645' : 'Today'}
            </Button>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={dir === 'rtl' ? goToPrevWeek : goToNextWeek}>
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
        <div className="flex items-center gap-2">
          <Select value={doctorFilter} onValueChange={setDoctorFilter}>
            <SelectTrigger className="h-7 text-xs w-[160px] border-border/60">
              <SelectValue placeholder={isAr ? '\u0643\u0644 \u0627\u0644\u0623\u0637\u0628\u0627\u0621' : 'All Doctors'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isAr ? '\u0643\u0644 \u0627\u0644\u0623\u0637\u0628\u0627\u0621' : 'All Doctors'}</SelectItem>
              {doctors.map((doc) => (
                <SelectItem key={doc.id} value={doc.id}>{doc.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" className="h-7 text-xs gap-1.5 bg-[#038387] hover:bg-[#038387]/90 text-white" onClick={openAppointmentDialog}>
            <Plus className="w-3.5 h-3.5" />
            {isAr ? '\u0645\u0648\u0639\u062f \u062c\u062f\u064a\u062f' : 'New Appointment'}
          </Button>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, x: viewMode === 'day' ? (dir === 'rtl' ? 20 : -20) : (dir === 'rtl' ? -20 : 20) }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: viewMode === 'day' ? (dir === 'rtl' ? -20 : 20) : (dir === 'rtl' ? 20 : -20) }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="border rounded-xl overflow-hidden bg-background shadow-sm"
        >
          {viewMode === 'week' ? renderWeekView() : renderDayView()}
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center gap-4 flex-wrap px-1">
        <span className="text-[11px] text-muted-foreground font-medium">{isAr ? '\u062d\u0627\u0644\u0629 \u0627\u0644\u0645\u0648\u0639\u062f:' : 'Status:'}</span>
        {(Object.keys(STATUS_COLORS) as Array<keyof typeof STATUS_COLORS>).map((status) => {
          const colors = statusColors(status as string)
          const statusLabels = isAr ? STATUS_LABELS_AR : STATUS_LABELS_EN
          return (
            <div key={status} className="flex items-center gap-1.5">
              <div className={`w-2.5 h-2.5 rounded-sm ${colors.bg}`} />
              <span className="text-[11px] text-muted-foreground">{statusLabels[status] || status}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
