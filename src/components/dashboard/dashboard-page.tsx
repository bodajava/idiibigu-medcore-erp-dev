'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import {
  Users, CalendarDays, DollarSign, TrendingUp, AlertTriangle,
  Activity, BedDouble, TestTubes, FileText, ArrowUpRight, ArrowDownRight,
  Clock, Stethoscope, Pill, CreditCard, Shield, Heart, Zap, FlaskConical, CalendarCheck,
  CheckCircle2, Circle, Receipt, Package, ClipboardCheck, UserCheck, HeartPulse, ChevronRight, BarChart3, PieChart as PieChartIcon,
  Server, Database, Gauge, UserPlus, AlertCircle, CalendarPlus, 
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts'
import { dashboardKPIs, revenueData, departmentData, liveActivities, mockAppointments, mockPatients, mockDoctors, mockEmployees } from '@/lib/mock-data'
import { motion } from 'framer-motion'

const kpiSparklineData: Record<string, number[]> = {
  "Today's Patients": [38, 42, 35, 47, 40, 44, 47],
  'Appointments': [44, 48, 40, 52, 45, 49, 52],
  "Today's Revenue": [15200, 16800, 14500, 17100, 16200, 17900, 18450],
  'Outstanding Bills': [128000, 126500, 127200, 125800, 126100, 125500, 125800],
  'Bed Occupancy': [72, 75, 71, 78, 76, 80, 78.5],
  'Lab Tests': [18, 22, 20, 24, 21, 26, 24],
  'Insurance Claims': [28, 30, 27, 32, 29, 31, 34],
  'Avg Wait Time': [16, 15, 17, 14, 15, 13, 14],
}

const kpiCards = [
  { label: "Today's Patients", labelAr: 'مرضى اليوم', value: dashboardKPIs.todayPatients, icon: Users, color: 'text-[#038387]', bg: 'bg-[#038387]/10', change: '+8%', up: true, live: true },
  { label: 'Appointments', labelAr: 'المواعيد', value: dashboardKPIs.todayAppointments, icon: CalendarDays, color: 'text-emerald-600', bg: 'bg-emerald-500/10', change: '+5%', up: true, live: true },
  { label: "Today's Revenue", labelAr: 'إيرادات اليوم', value: `$${dashboardKPIs.todayRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-500/10', change: '+12.5%', up: true, live: true },
  { label: 'Outstanding Bills', labelAr: 'فواتير معلقة', value: `$${dashboardKPIs.outstandingBills.toLocaleString()}`, icon: CreditCard, color: 'text-rose-600', bg: 'bg-rose-500/10', change: '-3%', up: false, live: false },
  { label: 'Bed Occupancy', labelAr: 'شغل الأسرة', value: `${dashboardKPIs.bedOccupancy}%`, icon: BedDouble, color: 'text-violet-600', bg: 'bg-violet-500/10', change: '+2.1%', up: true, live: true },
  { label: 'Lab Tests', labelAr: 'تحاليل', value: 24, icon: TestTubes, color: 'text-cyan-600', bg: 'bg-cyan-500/10', change: '+15%', up: true, live: false },
  { label: 'Insurance Claims', labelAr: 'مطالبات التأمين', value: dashboardKPIs.insuranceClaims, icon: Shield, color: 'text-teal-600', bg: 'bg-teal-500/10', change: '+7%', up: true, live: false },
  { label: 'Avg Wait Time', labelAr: 'متوسط الانتظار', value: `${dashboardKPIs.avgWaitTime} min`, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-500/10', change: '-5%', up: false, live: true },
]

type CriticalAlertSeverity = 'critical' | 'warning'

interface CriticalAlert {
  id: string
  severity: CriticalAlertSeverity
  message: string
  messageAr: string
  time: string
  timeAr: string
  action: (isAr: boolean) => string
}

const criticalAlerts: CriticalAlert[] = [
  { id: 'ca1', severity: 'critical', message: 'Paracetamol 500mg - OUT OF STOCK', messageAr: 'باراسيتامول 500 مجم - نفذ من المخزون', time: '5 min ago', timeAr: 'منذ ٥ دقائق', action: isAr => isAr ? 'إعادة طلب' : 'Reorder' },
  { id: 'ca2', severity: 'critical', message: 'James Wilson - Critical BNP result pending', messageAr: 'جيمس ويلسون - نتيجة BNP حرجة معلقة', time: '12 min ago', timeAr: 'منذ ١٢ دقيقة', action: isAr => isAr ? 'عرض' : 'Review' },
  { id: 'ca3', severity: 'warning', message: 'Ciprofloxacin 500mg - Below minimum stock (15 units)', messageAr: 'سيبروفلوكساسين 500 مجم - أقل من الحد الأدنى (١٥ وحدة)', time: '1 hour ago', timeAr: 'منذ ساعة', action: isAr => isAr ? 'إعادة طلب' : 'Reorder' },
  { id: 'ca4', severity: 'warning', message: 'Amoxicillin 250mg expires in 6 months (Aug 2025)', messageAr: 'أموكسيسيلين 250 مجم ينتهي خلال ٦ أشهر (أغسطس ٢٠٢٥)', time: '2 hours ago', timeAr: 'منذ ساعتين', action: isAr => isAr ? 'تفاصيل' : 'Details' },
]

const staffOnDuty = [
  { name: 'Dr. Emily Carter', nameAr: 'د. إيميلي كارتر', role: 'Cardiologist', roleAr: 'أخصائية قلب', status: 'available' as const, color: '#038387' },
  { name: 'Dr. Khalid Mansour', nameAr: 'د. خالد منصور', role: 'Orthopedist', roleAr: 'جراح عظام', status: 'busy' as const, color: '#f97316' },
  { name: 'Dr. Lisa Park', nameAr: 'د. ليزا بارك', role: 'Pediatrician', roleAr: 'طبيبة أطفال', status: 'available' as const, color: '#038387' },
  { name: 'Dr. Omar Abdel Nasser', nameAr: 'د. عمر عبد الناصر', role: 'Dermatologist', roleAr: 'أخصائي جلدية', status: 'available' as const, color: '#038387' },
  { name: 'Nurse Rachel Kim', nameAr: 'الممرضة راشيل كيم', role: 'Head Nurse', roleAr: 'ممرضة رئيسية', status: 'busy' as const, color: '#f97316' },
  { name: 'Dr. Raj Patel', nameAr: 'د. راج باتل', role: 'Neurologist', roleAr: 'أخصائي أعصاب', status: 'available' as const, color: '#038387' },
  { name: 'Ahmed Ibrahim', nameAr: 'أحمد إبراهيم', role: 'Lab Tech', roleAr: 'فني معمل', status: 'busy' as const, color: '#f97316' },
  { name: 'Sara Li', nameAr: 'سارة لي', role: 'Receptionist', roleAr: 'موظفة استقبال', status: 'offline' as const, color: '#6b7280' },
]

const weeklyRevenueExpenseData = [
  { day: 'Mon', revenue: 4200, expenses: 2100 },
  { day: 'Tue', revenue: 3800, expenses: 1950 },
  { day: 'Wed', revenue: 5100, expenses: 2400 },
  { day: 'Thu', revenue: 4500, expenses: 2200 },
  { day: 'Fri', revenue: 3300, expenses: 1800 },
  { day: 'Sat', revenue: 2200, expenses: 1200 },
  { day: 'Sun', revenue: 2800, expenses: 1500 },
]

const liveActivityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  CalendarDays, FlaskConical: TestTubes, CreditCard, AlertTriangle, FileText, BedDouble, Activity, ClipboardCheck,
}

const patientFlowStages = [
  { key: 'checkin', label: 'Check-in', labelAr: 'تسجيل الدخول', count: 5, icon: ClipboardCheck, threshold: 3 },
  { key: 'triage', label: 'Triage', labelAr: 'الفرز الطبي', count: 3, icon: HeartPulse, threshold: 3 },
  { key: 'consultation', label: 'Consultation', labelAr: 'الاستشارة', count: 8, icon: Stethoscope, threshold: 3 },
  { key: 'lab', label: 'Lab/Imaging', labelAr: 'المعمل/الأشعة', count: 4, icon: TestTubes, threshold: 3 },
  { key: 'treatment', label: 'Treatment', labelAr: 'العلاج', count: 2, icon: Pill, threshold: 3 },
  { key: 'discharge', label: 'Discharge', labelAr: 'الخروج', count: 6, icon: UserCheck, threshold: 3 },
]

const pendingTasks = [
  { id: 't1', label: 'Review 3 critical lab results', labelAr: 'مراجعة ٣ نتائج تحاليل حرجة', priority: 'high' as const, time: '10:30 AM', timeAr: '١٠:٣٠ ص' },
  { id: 't2', label: 'Approve 5 pending prescriptions', labelAr: 'اعتماد ٥ وصفات طبية معلقة', priority: 'high' as const, time: '11:00 AM', timeAr: '١١:٠٠ ص' },
  { id: 't3', label: 'Follow-up with 2 discharged patients', labelAr: 'متابعة ٢ مرضى بعد الخروج', priority: 'medium' as const, time: '02:00 PM', timeAr: '٢:٠٠ م' },
  { id: 't4', label: 'Schedule staff meeting for next week', labelAr: 'جدولة اجتماع الموظفين للأسبوع القادم', priority: 'low' as const, time: '04:30 PM', timeAr: '٤:٣٠ م' },
]

const bedGrid = [
  { id: 'B01', room: '101', status: 'occupied' as const, patient: 'S. Johnson' },
  { id: 'B02', room: '102', status: 'occupied' as const, patient: 'A. Al-Rashid' },
  { id: 'B03', room: 'A-1', status: 'occupied' as const, patient: 'J. Wilson' },
  { id: 'B04', room: 'A-2', status: 'occupied' as const, patient: 'F. Hassan' },
  { id: 'B05', room: 'A-3', status: 'occupied' as const, patient: 'M. Garcia' },
  { id: 'B06', room: 'A-4', status: 'available' as const, patient: null },
  { id: 'B07', room: 'B-1', status: 'occupied' as const, patient: 'C. Wei' },
  { id: 'B08', room: 'B-2', status: 'available' as const, patient: null },
  { id: 'B09', room: 'B-3', status: 'occupied' as const, patient: 'M. Al-Farsi' },
  { id: 'B10', room: 'B-4', status: 'occupied' as const, patient: 'O. Brown' },
  { id: 'B11', room: 'ICU1', status: 'occupied' as const, patient: 'J. Wilson' },
  { id: 'B12', room: 'ICU2', status: 'available' as const, patient: null },
  { id: 'B13', room: 'OR-1', status: 'maintenance' as const, patient: null },
  { id: 'B14', room: 'OR-2', status: 'occupied' as const, patient: 'S. Johnson' },
  { id: 'B15', room: 'R-1', status: 'available' as const, patient: null },
  { id: 'B16', room: 'R-2', status: 'available' as const, patient: null },
  { id: 'B17', room: 'ER-1', status: 'occupied' as const, patient: 'J. Wilson' },
  { id: 'B18', room: 'ER-2', status: 'reserved' as const, patient: null },
  { id: 'B19', room: '201', status: 'available' as const, patient: null },
  { id: 'B20', room: '202', status: 'available' as const, patient: null },
]

const deptUtilization = [
  { name: 'Cardiology', nameAr: 'أمراض القلب', value: 85 },
  { name: 'Orthopedics', nameAr: 'جراحة العظام', value: 72 },
  { name: 'Pediatrics', nameAr: 'طب الأطفال', value: 91 },
  { name: 'Dermatology', nameAr: 'الجلدية', value: 58 },
  { name: 'OB-GYN', nameAr: 'النساء والتوليد', value: 67 },
  { name: 'Neurology', nameAr: 'الأعصاب', value: 45 },
  { name: 'Emergency', nameAr: 'الطوارئ', value: 78 },
]

const weeklyVisitsDataEn = [
  { day: 'Mon', patients: 42, emergency: 8 },
  { day: 'Tue', patients: 38, emergency: 6 },
  { day: 'Wed', patients: 51, emergency: 12 },
  { day: 'Thu', patients: 45, emergency: 9 },
  { day: 'Fri', patients: 33, emergency: 5 },
  { day: 'Sat', patients: 22, emergency: 3 },
  { day: 'Sun', patients: 28, emergency: 4 },
]

function getStatusColor(status: string) {
  switch (status) {
    case 'in-progress': return 'bg-amber-500'
    case 'waiting': return 'bg-cyan-500'
    case 'scheduled': return 'bg-[#038387]'
    case 'completed': return 'bg-emerald-500'
    case 'cancelled': return 'bg-rose-500'
    case 'no-show': return 'bg-gray-400'
    default: return 'bg-gray-400'
  }
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'in-progress': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
    case 'waiting': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300'
    case 'scheduled': return 'bg-[#038387]/10 text-[#038387] dark:bg-[#038387]/20'
    case 'completed': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
    default: return 'bg-gray-100 text-gray-600'
  }
}

function getBedStatusStyle(status: string) {
  switch (status) {
    case 'occupied': return 'bg-teal-500/20 border-teal-500/40 text-teal-700 dark:text-teal-300'
    case 'available': return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
    case 'maintenance': return 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400'
    case 'reserved': return 'bg-violet-500/15 border-violet-500/30 text-violet-600 dark:text-violet-400'
    default: return 'bg-gray-100 border-gray-200 text-gray-500'
  }
}

function getBedDotColor(status: string) {
  switch (status) {
    case 'occupied': return 'bg-teal-500'
    case 'available': return 'bg-emerald-500'
    case 'maintenance': return 'bg-amber-500'
    case 'reserved': return 'bg-violet-500'
    default: return 'bg-gray-400'
  }
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case 'high': return 'bg-rose-500'
    case 'medium': return 'bg-amber-500'
    case 'low': return 'bg-emerald-500'
    default: return 'bg-gray-400'
  }
}

function getUtilBarColor(value: number) {
  if (value >= 85) return 'bg-rose-500'
  if (value >= 70) return 'bg-amber-500'
  if (value >= 50) return 'bg-[#038387]'
  return 'bg-emerald-500'
}

function getUtilTextColor(value: number) {
  if (value >= 85) return 'text-rose-600 dark:text-rose-400'
  if (value >= 70) return 'text-amber-600 dark:text-amber-400'
  if (value >= 50) return 'text-[#038387]'
  return 'text-emerald-600 dark:text-emerald-400'
}

type AreaTooltipProps = { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }

function RevenueTooltip({ active, payload, label }: AreaTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-[#038387]/20 bg-background p-3 shadow-lg">
        <p className="text-xs font-semibold text-[#038387] mb-1.5">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-muted-foreground">{entry.name}</span>
            </span>
            <span className="font-semibold">${(entry.value / 1000).toFixed(0)}k</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

type PieTooltipProps = { active?: boolean; payload?: Array<{ name: string; value: number; payload: { color: string } }> }

function PieTooltip({ active, payload }: PieTooltipProps) {
  const item = payload?.[0]
  if (!active || !item) return null

  return (
    <div className="rounded-lg border border-[#038387]/20 bg-background p-3 shadow-lg">
      <p className="text-xs font-semibold text-[#038387] mb-1">{item.name}</p>
      <p className="text-lg font-bold" style={{ color: item.payload.color }}>{item.value}</p>
      <p className="text-[10px] text-muted-foreground">patients</p>
    </div>
  )
}

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
}

export function DashboardPage() {
  const { language, currentUser, setCurrentPage, setSelectedPatientId, setSelectedDoctorId, openPatientDialog, openAppointmentDialog, openLabOrderDialog, openPrescriptionDialog, openInvoiceDialog, openReorderDialog } = useAppStore()
  const isAr = language === 'ar'
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set())
  const [timeRange, setTimeRange] = useState<'7days' | '30days' | '12months'>('12months')

  const todayAppointments = mockAppointments.filter(a => a.date === '2025-01-15' && a.status !== 'cancelled' && a.status !== 'no-show')
  const criticalPatients = mockPatients.filter(p => p.status === 'critical')

  const hour = new Date().getHours()
  const greeting = hour < 12 ? (isAr ? 'صباح الخير' : 'Good Morning') : hour < 17 ? (isAr ? 'مساء الخير' : 'Good Afternoon') : (isAr ? 'مساء الخير' : 'Good Evening')
  const userName = currentUser ? (isAr && currentUser.nameAr ? currentUser.nameAr : currentUser.name) : (isAr ? 'مستخدم' : 'User')
  const today = new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  const nextAppointments = todayAppointments.filter(a => a.status !== 'completed').slice(0, 3)
  const totalWeeklyRevenue = weeklyRevenueExpenseData.reduce((s, d) => s + d.revenue, 0)
  const totalWeeklyExpenses = weeklyRevenueExpenseData.reduce((s, d) => s + d.expenses, 0)

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => {
      const next = new Set(prev)
      if (next.has(taskId)) next.delete(taskId)
      else next.add(taskId)
      return next
    })
  }

  const occupiedBeds = bedGrid.filter(b => b.status === 'occupied').length
  const totalBeds = bedGrid.length
  const occupancyPct = Math.round((occupiedBeds / totalBeds) * 100)

  const timeRangeOptions = [
    { key: '7days' as const, label: isAr ? 'آخر 7 أيام' : 'Last 7 Days' },
    { key: '30days' as const, label: isAr ? 'آخر 30 يوم' : 'Last 30 Days' },
    { key: '12months' as const, label: isAr ? 'آخر 12 شهر' : 'Last 12 Months' },
  ]

  return (
    <div className="space-y-6">
      {/* ===== Welcome Banner ===== */}
      <motion.div
        {...fadeInUp}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#038387] to-[#026a6e] text-white p-6 md:p-8"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{greeting}, {userName}</h1>
            <p className="text-white/80 text-sm mt-1 font-medium">{today}</p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1">
            <p className="text-white/90 text-sm">
              {isAr
                ? `لديك ${todayAppointments.length} مواعيد و ${pendingTasks.length - completedTasks.size} مهام معلقة اليوم`
                : `You have ${todayAppointments.length} appointments and ${pendingTasks.length - completedTasks.size} pending tasks today`
              }
            </p>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-medical-pulse" />
              <span className="text-white/70 text-xs">{isAr ? 'النظام يعمل' : 'All systems operational'}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ===== Critical Patient Alert Banner ===== */}
      {criticalPatients.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50"
        >
          <div className="w-10 h-10 rounded-lg bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">{isAr ? 'تنبيه حرج!' : 'Critical Alert!'}</p>
            <p className="text-xs text-rose-600 dark:text-rose-300 truncate">
              {isAr ? 'مريض حالة حرجة - جيمس ويلسون (غرفة الطوارئ)' : 'Critical patient - James Wilson (ER Room 1)'}
            </p>
          </div>
          <Button size="sm" className="shrink-0 bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20 h-8 text-xs font-medium"
            onClick={() => { setSelectedPatientId('P004'); setCurrentPage('patient-detail') }}>
            {isAr ? 'عرض التفاصيل' : 'View Details'}
          </Button>
        </motion.div>
      )}

      {/* ===== Quick Stats Bar ===== */}
      <motion.div {...fadeInUp} transition={{ delay: 0.05 }}>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { icon: Server, label: isAr ? 'حالة النظام' : 'System Status', value: isAr ? 'متصل' : 'Online', color: 'text-emerald-500' },
            { icon: Users, label: isAr ? 'المستخدمون النشطون' : 'Active Users', value: '24', color: 'text-[#038387]' },
            { icon: Gauge, label: isAr ? 'حمل الخادم' : 'Server Load', value: '34%', color: 'text-amber-500' },
            { icon: Database, label: isAr ? 'حجم قاعدة البيانات' : 'DB Size', value: '2.4 GB', color: 'text-violet-500' },
            { icon: Activity, label: isAr ? 'وقت التشغيل' : 'Uptime', value: '99.9%', color: 'text-emerald-500' },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="bg-muted/40 backdrop-blur rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-border/50">
                <Icon className={`w-3.5 h-3.5 ${stat.color}`} />
                <span className="text-muted-foreground">{stat.label}:</span>
                <span className="font-semibold">{stat.value}</span>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* ===== KPI Cards (Enhanced with Sparklines + Hover + Live Indicator) ===== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          const sparkData = kpiSparklineData[kpi.label]?.map((v, i) => ({ v, i })) || []
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.03, boxShadow: '0 8px 30px rgba(3,131,135,0.12)' }}
              className="transition-all duration-200"
            >
              <Card className="medical-card kpi-card glow-card overflow-hidden relative">
                {kpi.live && (
                  <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-emerald-500 animate-medical-pulse" />
                )}
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">{isAr ? kpi.labelAr : kpi.label}</p>
                      <p className="text-3xl font-extrabold tracking-tight font-mono tabular-nums">{kpi.value}</p>
                      <div className="flex items-center gap-1 pt-0.5">
                        {kpi.up ? (
                          <div className="flex items-center gap-0.5 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded-full">
                            <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">{kpi.change}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-0.5 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5 rounded-full">
                            <ArrowDownRight className="w-3 h-3 text-rose-500" />
                            <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">{kpi.change}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center shadow-sm`}>
                        <Icon className={`w-6 h-6 ${kpi.color}`} />
                      </div>
                      {sparkData.length > 0 && (
                        <div className="w-16 h-6 opacity-60">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={sparkData} margin={{ top: 2, right: 2, bottom: 0, left: 2 }}>
                              <Line type="monotone" dataKey="v" stroke={kpi.up ? '#10b981' : '#f43f5e'} strokeWidth={1.5} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* ===== New Widgets Row: Appointment Quick View + Revenue vs Expenses + Critical Alerts ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Appointment Quick View */}
        <motion.div {...fadeInUp} transition={{ delay: 0.1 }}>
          <Card className="medical-card h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                    <CalendarDays className="w-4 h-4 text-[#038387]" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">{isAr ? 'المواعيد القادمة' : 'Upcoming Appointments'}</CardTitle>
                    <CardDescription className="text-[10px]">{isAr ? 'أول ٣ مواعيد قادمة' : 'Next 3 appointments'}</CardDescription>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {nextAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => { setSelectedPatientId(apt.patientId); setCurrentPage('patient-detail') }}
                >
                  <div className="text-center min-w-[42px]">
                    <p className="text-xs font-bold">{apt.time}</p>
                  </div>
                  <div className="w-px h-8 bg-border" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{apt.patientName}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{apt.doctorName}</p>
                  </div>
                  <Badge variant="secondary" className={`text-[9px] px-1.5 py-0 ${getStatusBadgeClass(apt.status)}`}>
                    {apt.status}
                  </Badge>
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-[#038387] hover:text-[#038387]/80 mt-1"
                onClick={() => setCurrentPage('appointments')}
              >
                {isAr ? 'عرض جميع المواعيد' : 'View all appointments'} →
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Revenue vs Expenses Comparison */}
        <motion.div {...fadeInUp} transition={{ delay: 0.15 }}>
          <Card className="medical-card h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">{isAr ? 'الإيرادات مقابل المصروفات' : 'Revenue vs Expenses'}</CardTitle>
                    <CardDescription className="text-[10px]">{isAr ? 'آخر ٧ أيام' : 'Last 7 days'}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                  <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    +${((totalWeeklyRevenue - totalWeeklyExpenses) / 1000).toFixed(1)}k {isAr ? 'صافي' : 'net'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-2">
                <div>
                  <p className="text-lg font-bold tabular-nums">${(totalWeeklyRevenue / 1000).toFixed(1)}k</p>
                  <p className="text-[10px] text-muted-foreground">{isAr ? 'إيرادات' : 'Revenue'}</p>
                </div>
                <div>
                  <p className="text-lg font-bold tabular-nums text-rose-500">${(totalWeeklyExpenses / 1000).toFixed(1)}k</p>
                  <p className="text-[10px] text-muted-foreground">{isAr ? 'مصروفات' : 'Expenses'}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0 chart-container">
              <div className="h-[130px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyRevenueExpenseData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                    <YAxis tick={{ fontSize: 9 }} className="text-muted-foreground" />
                    <Tooltip content={<RevenueTooltip />} />
                    <Bar dataKey="revenue" fill="#038387" radius={[3, 3, 0, 0]} name={isAr ? 'إيرادات' : 'Revenue'} barSize={12} />
                    <Bar dataKey="expenses" fill="#f97316" radius={[3, 3, 0, 0]} name={isAr ? 'مصروفات' : 'Expenses'} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Critical Alerts Widget */}
        <motion.div {...fadeInUp} transition={{ delay: 0.2 }}>
          <Card className="medical-card h-full border-amber-200/60 dark:border-amber-800/30">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">{isAr ? 'تنبيهات حرجة' : 'Critical Alerts'}</CardTitle>
                    <CardDescription className="text-[10px]">{isAr ? 'تحتاج اهتمام فوري' : 'Requires immediate attention'}</CardDescription>
                  </div>
                </div>
                <Badge variant="destructive" className="text-[10px] px-2">
                  {criticalAlerts.filter(a => a.severity === 'critical').length} {isAr ? 'حرج' : 'Critical'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {criticalAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg ${
                    alert.severity === 'critical'
                      ? 'bg-rose-50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-800/30'
                      : 'bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-800/30'
                  }`}
                >
                  <AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${alert.severity === 'critical' ? 'text-rose-500' : 'text-amber-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium leading-relaxed">{isAr ? alert.messageAr : alert.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{isAr ? alert.timeAr : alert.time}</p>
                  </div>
                  <Button
                    size="sm"
                    variant={alert.severity === 'critical' ? 'destructive' : 'outline'}
                    className="h-6 text-[9px] px-2 shrink-0"
                  >
                    {alert.action(isAr)}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ===== Staff On Duty Widget ===== */}
      <motion.div {...fadeInUp} transition={{ delay: 0.12 }}>
        <Card className="medical-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                  <UserCheck className="w-4 h-4 text-[#038387]" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">{isAr ? 'الموظفون في الخدمة' : 'Staff On Duty'}</CardTitle>
                  <CardDescription className="text-[10px]">{isAr ? 'الأطباء والممرضون المتاحون حالياً' : 'Currently available doctors & nurses'}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {[
                  { color: 'bg-emerald-500', label: isAr ? 'متاح' : 'Available' },
                  { color: 'bg-amber-500', label: isAr ? 'مشغول' : 'Busy' },
                  { color: 'bg-gray-400', label: isAr ? 'غير متصل' : 'Offline' },
                ].map((s) => (
                  <div key={s.label} className="flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${s.color}`} />
                    <span className="text-[10px] text-muted-foreground">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {staffOnDuty.map((staff, idx) => (
                <motion.div
                  key={staff.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + idx * 0.05 }}
                  className="flex flex-col items-center gap-2 group cursor-default"
                >
                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md transition-transform group-hover:scale-110"
                      style={{ backgroundColor: staff.color }}
                    >
                      {staff.name.split(' ').filter(n => n.length > 1).map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-background ${
                      staff.status === 'available' ? 'bg-emerald-500' : staff.status === 'busy' ? 'bg-amber-500' : 'bg-gray-400'
                    }`} />
                  </div>
                  <div className="text-center">
                    <p className="text-[11px] font-medium truncate max-w-[80px]">{isAr ? staff.nameAr : staff.name.replace('Dr. ', '')}</p>
                    <p className="text-[9px] text-muted-foreground">{isAr ? staff.roleAr : staff.role}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ===== Department Utilization Quick Row ===== */}
      <Card className="medical-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">{isAr ? 'استخدام الأقسام' : 'Department Utilization'}</CardTitle>
              <CardDescription className="text-xs mt-0.5">{isAr ? 'نسبة الإشغال حسب القسم اليوم' : "Today's occupancy rate by department"}</CardDescription>
            </div>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
            {deptUtilization.map((dept) => (
              <div key={dept.name} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground truncate">{isAr ? dept.nameAr : dept.name}</span>
                  <span className={`text-xs font-bold ${getUtilTextColor(dept.value)}`}>{dept.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${dept.value}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${getUtilBarColor(dept.value)}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ===== Weekly Patient Visits Bar Chart ===== */}
      <Card className="medical-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">{isAr ? 'زيارات المرضى الأسبوعية' : 'Weekly Patient Visits'}</CardTitle>
              <CardDescription className="text-xs mt-0.5">{isAr ? 'المواعيد اليومية مقابل الطوارئ' : 'Scheduled vs Emergency visits'}</CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#038387]" />
                <span className="text-[10px] text-muted-foreground">{isAr ? 'مواعيد' : 'Scheduled'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                <span className="text-[10px] text-muted-foreground">{isAr ? 'طوارئ' : 'Emergency'}</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-2 chart-container">
          <div className="h-[140px] chart-container rounded-xl">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyVisitsDataEn} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                <Tooltip content={<RevenueTooltip />} />
                <Bar dataKey="patients" fill="#038387" radius={[4, 4, 0, 0]} name={isAr ? 'مواعيد' : 'Scheduled'} />
                <Bar dataKey="emergency" fill="#f43f5e" radius={[4, 4, 0, 0]} name={isAr ? 'طوارئ' : 'Emergency'} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* ===== Charts Row ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart - Enhanced */}
        <Card className="lg:col-span-2 medical-card" style={{
          backgroundImage: 'radial-gradient(circle, hsl(var(--muted-foreground) / 0.05) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">{isAr ? 'الإيرادات والمصروفات' : 'Revenue & Expenses'}</CardTitle>
                <CardDescription className="text-xs mt-0.5">{isAr ? 'نظرة عامة على الأشهر الماضية' : 'Monthly financial overview'}</CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{dashboardKPIs.monthlyGrowth}%
              </Badge>
            </div>
            <div className="flex items-center gap-1 mt-2">
              {timeRangeOptions.map((opt) => (
                <Button
                  key={opt.key}
                  variant={timeRange === opt.key ? 'default' : 'ghost'}
                  size="sm"
                  className={`h-7 text-[10px] px-2.5 ${timeRange === opt.key ? 'bg-[#038387] hover:bg-[#038387]/90 text-white' : 'text-muted-foreground'}`}
                  onClick={() => setTimeRange(opt.key)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="pt-2 chart-container">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#038387" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#038387" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                  <Tooltip content={<RevenueTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#038387" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} name={isAr ? 'الإيرادات' : 'Revenue'} />
                  <Area type="monotone" dataKey="expenses" stroke="#f97316" fillOpacity={1} fill="url(#colorExpenses)" strokeWidth={2} name={isAr ? 'المصروفات' : 'Expenses'} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Department Distribution - Enhanced */}
        <Card className="medical-card" style={{
          backgroundImage: 'radial-gradient(circle, hsl(var(--muted-foreground) / 0.05) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">{isAr ? 'توزيع الأقسام' : 'Department Distribution'}</CardTitle>
            <CardDescription className="text-xs mt-0.5">{isAr ? 'المرضى حسب القسم' : 'Patients by department'}</CardDescription>
          </CardHeader>
          <CardContent className="pt-2 chart-container">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                  <Legend
                    iconSize={8}
                    iconType="circle"
                    wrapperStyle={{ fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ===== Patient Flow Tracker ===== */}
      <Card className="medical-card stat-card-gradient overflow-visible">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#038387]/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-[#038387]" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold">{isAr ? 'مسار المرضى' : 'Patient Flow Tracker'}</CardTitle>
                <CardDescription className="text-xs">{isAr ? 'عدد المرضى في كل مرحلة من رحلة العلاج' : 'Patient count at each stage of the care journey'}</CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="gap-1.5 px-3 py-1 text-xs">
              <Users className="w-3 h-3" />
              {patientFlowStages.reduce((sum, s) => sum + s.count, 0)} {isAr ? 'إجمالي' : 'Total'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-0">
            {patientFlowStages.map((stage, index) => {
              const Icon = stage.icon
              const isHigh = stage.count > stage.threshold
              const isEmpty = stage.count === 0
              return (
                <div key={stage.key} className="flex items-center gap-2 md:gap-0">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl min-w-[90px] transition-all cursor-default ${
                      isEmpty
                        ? 'bg-muted/30 opacity-50'
                        : isHigh
                          ? 'bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40'
                          : 'bg-[#038387]/5 dark:bg-[#038387]/10 border border-[#038387]/15'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isEmpty
                        ? 'bg-muted'
                        : isHigh
                          ? 'bg-amber-100 dark:bg-amber-900/40'
                          : 'bg-[#038387]/10'
                    }`}>
                      <Icon className={`w-4 h-4 ${isEmpty ? 'text-muted-foreground/40' : isHigh ? 'text-amber-600 dark:text-amber-400' : 'text-[#038387]'}`} />
                    </div>
                    <span className={`text-xl font-bold tabular-nums ${isEmpty ? 'text-muted-foreground/40' : isHigh ? 'text-amber-600 dark:text-amber-400' : 'text-[#038387]'}`}>{stage.count}</span>
                    <span className="text-[10px] text-muted-foreground font-medium">{isAr ? stage.labelAr : stage.label}</span>
                  </motion.div>
                  {index < patientFlowStages.length - 1 && (
                    <div className="hidden md:flex items-center mx-1">
                      <ChevronRight className={`w-4 h-4 text-muted-foreground/30 ${isAr ? 'rotate-180' : ''}`} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* ===== Patient Demographics & Department Utilization ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#038387]" />
              {isAr ? 'التوزيع الديموغرافي' : 'Patient Demographics'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-center justify-center mb-4">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={[
                    { name: isAr ? 'ذكور' : 'Male', value: 45, fill: 'oklch(0.495 0.09 195)' },
                    { name: isAr ? 'إناث' : 'Female', value: 55, fill: 'oklch(0.65 0.15 310)' },
                    { name: isAr ? 'أطفال' : 'Pediatric', value: 20, fill: 'oklch(0.75 0.12 85)' },
                    { name: isAr ? 'كبار' : 'Senior', value: 15, fill: 'oklch(0.65 0.15 140)' },
                  ]} innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value" cx="50%" cy="50%">
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: isAr ? 'ذكور' : 'Male', value: '45%', color: 'oklch(0.495 0.09 195)' },
                { label: isAr ? 'إناث' : 'Female', value: '55%', color: 'oklch(0.65 0.15 310)' },
                { label: isAr ? 'أطفال' : 'Pediatric', value: '20%', color: 'oklch(0.75 0.12 85)' },
                { label: isAr ? 'كبار' : 'Senior', value: '15%', color: 'oklch(0.65 0.15 140)' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2 p-1.5 rounded-md bg-muted/50">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="ml-auto font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#038387]" />
              {isAr ? 'استخدام الأقسام' : 'Dept. Utilization'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3">
              {deptUtilization.map(dept => (
                <div key={dept.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span>{isAr ? dept.nameAr : dept.name}</span>
                    <span className="font-semibold tabular-nums">{dept.value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${dept.value}%`,
                        backgroundColor: dept.value > 80 ? 'oklch(0.577 0.245 27.325)' : dept.value > 60 ? 'oklch(0.75 0.12 85)' : 'oklch(0.495 0.09 195)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ===== Bottom Row - Appointments + Live Activity + Bed Management ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Today's Appointments */}
        <Card className="lg:col-span-2 medical-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">{isAr ? "مواعيد اليوم" : "Today's Appointments"}</CardTitle>
                <CardDescription className="text-xs mt-0.5">{todayAppointments.length} {isAr ? 'موعيد' : 'appointments'}</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setCurrentPage('appointments')}>
                {isAr ? 'عرض الكل' : 'View All'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {todayAppointments.slice(0, 6).map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => { setSelectedPatientId(apt.patientId); setCurrentPage('patient-detail') }}
                >
                  <div className="text-center min-w-[50px]">
                    <p className="text-sm font-bold">{apt.time}</p>
                    <p className="text-[10px] text-muted-foreground">{apt.duration} min</p>
                  </div>
                  <div className="w-px h-10 bg-border" />
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary">{apt.patientName.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{apt.patientName}</p>
                    <p className="text-xs text-muted-foreground truncate">{apt.doctorName} · {apt.doctorSpecialty}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="text-[10px] px-2 py-0.5 capitalize">
                      {apt.type}
                    </Badge>
                    <span className={`w-2.5 h-2.5 rounded-full ${getStatusColor(apt.status)}`} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Live Activity Feed */}
        <Card className="medical-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">{isAr ? 'النشاط المباشر' : 'Live Activity'}</CardTitle>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-medical-pulse" />
                <span className="text-[10px] text-muted-foreground">{isAr ? 'مباشر' : 'Live'}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[340px]">
              <div className="px-4 space-y-1">
                {liveActivities.map((activity) => {
                  const actTypeColors: Record<string, string> = {
                    appointment: 'bg-[#038387]/10 text-[#038387]',
                    lab: 'bg-cyan-500/10 text-cyan-600',
                    billing: 'bg-emerald-500/10 text-emerald-600',
                    emergency: 'bg-rose-500/10 text-rose-600',
                    prescription: 'bg-violet-500/10 text-violet-600',
                    room: 'bg-amber-500/10 text-amber-600',
                  }
                  const actIcons: Record<string, React.ComponentType<{ className?: string }>> = {
                    CalendarDays, FlaskConical, CreditCard, AlertTriangle, FileText, BedDouble, CalendarCheck, TestTubes,
                  }
                  const Icon = actIcons[activity.icon] || Activity
                  return (
                    <div key={activity.id} className="flex items-start gap-3 py-2.5 border-b border-border/50 last:border-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${actTypeColors[activity.type] || 'bg-gray-100'}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs leading-relaxed">{activity.message}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{activity.time}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Bed Management Overview */}
        <Card className="medical-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">{isAr ? 'إدارة الأسرة' : 'Bed Management'}</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  {occupiedBeds}/{totalBeds} {isAr ? 'أسرة مشغولة' : 'beds occupied'} ({occupancyPct}%)
                </CardDescription>
              </div>
              <BedDouble className="w-4 h-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-1.5">
              {bedGrid.map((bed) => (
                <div
                  key={bed.id}
                  className={`rounded-md border px-1 py-1.5 text-center transition-colors ${getBedStatusStyle(bed.status)}`}
                  title={bed.patient || (isAr ? 'متاح' : 'Available')}
                >
                  <p className="text-[9px] font-semibold leading-tight">{bed.room}</p>
                  <p className={`w-1.5 h-1.5 rounded-full mx-auto mt-1 ${getBedDotColor(bed.status)}`} />
                  {bed.patient && (
                    <p className="text-[7px] mt-0.5 truncate leading-tight opacity-70">{bed.patient}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-3 pt-2 border-t border-border/50">
              {[
                { color: 'bg-teal-500', label: isAr ? 'مشغول' : 'Occupied' },
                { color: 'bg-emerald-500', label: isAr ? 'متاح' : 'Available' },
                { color: 'bg-amber-500', label: isAr ? 'صيانة' : 'Maintenance' },
                { color: 'bg-violet-500', label: isAr ? 'محجوز' : 'Reserved' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${item.color}`} />
                  <span className="text-[9px] text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ===== Quick Actions Row - Enhanced ===== */}
      <div className="grid grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: isAr ? 'تسجيل مريض جديد' : 'New Patient', icon: Users, color: 'bg-gradient-to-br from-[#038387] to-[#04a0a5]', onClick: openPatientDialog },
          { label: isAr ? 'موعد جديد' : 'New Appointment', icon: CalendarDays, color: 'bg-gradient-to-br from-emerald-500 to-emerald-600', onClick: openAppointmentDialog },
          { label: isAr ? 'وصفة طبية' : 'Prescription', icon: FileText, color: 'bg-gradient-to-br from-violet-500 to-violet-600', onClick: openPrescriptionDialog },
          { label: isAr ? 'طلب تحليل' : 'Lab Order', icon: TestTubes, color: 'bg-gradient-to-br from-cyan-500 to-cyan-600', onClick: openLabOrderDialog },
          { label: isAr ? 'فاتورة جديدة' : 'New Invoice', icon: Receipt, color: 'bg-gradient-to-br from-amber-500 to-amber-600', onClick: openInvoiceDialog },
          { label: isAr ? 'إعادة طلب صيدلية' : 'Reorder Pharmacy', icon: Package, color: 'bg-gradient-to-br from-rose-500 to-rose-600', onClick: openReorderDialog },
        ].map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.label}
              onClick={action.onClick}
              className={`${action.color} text-white h-auto py-4 flex flex-col items-center gap-2 rounded-xl transition-all duration-200 hover:shadow-lg hover:-translate-y-1 active:translate-y-0 shadow-md`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{action.label}</span>
            </Button>
          )
        })}
      </div>

      {/* ===== AI Insights Card ===== */}
      <Card className="medical-card-premium border-[#038387]/20 bg-gradient-to-br from-[#038387]/5 to-transparent breathing-glow">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#038387]/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-[#038387]" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">{isAr ? 'تحليلات الذكاء الاصطناعي' : 'AI Insights'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'توصيات ذكية بناءً على البيانات' : 'Smart recommendations based on data analysis'}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: isAr ? 'التنبيهات الحرجة' : 'Critical Alerts',
                desc: isAr ? '٣ نتائج تحاليل خارج النطاق الطبيعي تحتاج مراجعة فورية' : '3 lab results outside normal range need immediate review',
                count: 3, color: 'text-rose-600',
              },
              {
                title: isAr ? 'المتابعة المطلوبة' : 'Follow-up Required',
                desc: isAr ? '٥ مرضى بحاجة لموعد متابعة هذا الأسبوع' : '5 patients need follow-up appointments this week',
                count: 5, color: 'text-amber-600',
              },
              {
                title: isAr ? 'الأدوية المنخفضة' : 'Low Stock Medicines',
                desc: isAr ? '٢ أدوية تحت مستوى الحد الأدنى، تحتاج إعادة طلب' : '2 medicines below minimum stock level, reorder needed',
                count: 2, color: 'text-orange-600',
              },
            ].map((insight) => (
              <div key={insight.title} className="flex items-start gap-3 p-3 rounded-lg bg-card/50">
                <span className={`text-2xl font-bold ${insight.color}`}>{insight.count}</span>
                <div>
                  <p className="text-sm font-medium">{insight.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{insight.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ===== Pending Tasks Widget ===== */}
      <Card className="medical-card stat-card-gradient">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold">
                  {isAr ? 'المهام المعلقة' : 'Pending Tasks'}
                </CardTitle>
                <CardDescription className="text-xs">
                  {isAr ? 'مهام عاجلة تحتاج اهتمامك' : 'Urgent tasks requiring your attention'}
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs font-semibold">
              {pendingTasks.length - completedTasks.size} {isAr ? 'متبقي' : 'remaining'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {pendingTasks.map((task) => {
              const isCompleted = completedTasks.has(task.id)
              return (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer ${isCompleted ? 'bg-muted/30 opacity-60' : 'hover:bg-muted/50'}`}
                  onClick={() => toggleTask(task.id)}
                >
                  <button className="shrink-0 focus:outline-none" onClick={(e) => { e.stopPropagation(); toggleTask(task.id) }}>
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-[#038387]" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground/40 hover:text-[#038387]/60 transition-colors" />
                    )}
                  </button>
                  <span className={`w-2 h-2 rounded-full shrink-0 ${getPriorityColor(task.priority)}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${isCompleted ? 'line-through text-muted-foreground' : 'font-medium'}`}>
                      {isAr ? task.labelAr : task.label}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span className="text-[10px]">{isAr ? task.timeAr : task.time}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* ===== Bottom CTA Section ===== */}
      <motion.div {...fadeInUp} transition={{ delay: 0.1 }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: isAr ? 'مريض جديد' : 'New Patient', labelDesc: isAr ? 'تسجيل مريض جديد في النظام' : 'Register a new patient in the system', icon: UserPlus, gradient: 'from-[#038387] to-[#026a6e]', onClick: openPatientDialog },
            { label: isAr ? 'حجز موعد' : 'Book Appointment', labelDesc: isAr ? 'جدولة موعد جديد' : 'Schedule a new appointment', icon: CalendarPlus, gradient: 'from-emerald-500 to-emerald-600', onClick: openAppointmentDialog },
            { label: isAr ? 'طلب تحليل' : 'Order Lab Test', labelDesc: isAr ? 'طلب تحليل مخبري جديد' : 'Request a new lab test', icon: TestTubes, gradient: 'from-cyan-500 to-cyan-600', onClick: openLabOrderDialog },
            { label: isAr ? 'إنشاء فاتورة' : 'Create Invoice', labelDesc: isAr ? 'إصدار فاتورة جديدة' : 'Issue a new invoice', icon: Receipt, gradient: 'from-amber-500 to-amber-600', onClick: openInvoiceDialog },
          ].map((cta) => {
            const Icon = cta.icon
            return (
              <motion.div
                key={cta.label}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={cta.onClick}
                className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${cta.gradient} text-white p-5 cursor-pointer shadow-lg hover:shadow-xl transition-shadow duration-300`}
              >
                <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                  <Icon className="w-8 h-8 mb-3 opacity-90" />
                  <p className="text-sm font-bold">{cta.label}</p>
                  <p className="text-[10px] text-white/70 mt-0.5">{cta.labelDesc}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
