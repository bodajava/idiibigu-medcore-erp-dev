'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import {
  Users, CalendarDays, DollarSign, TrendingUp, AlertTriangle,
  Activity, BedDouble, TestTubes, FileText, ArrowUpRight, ArrowDownRight,
  Clock, Stethoscope, Pill, CreditCard, Shield, Heart, Zap, FlaskConical, CalendarCheck
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { dashboardKPIs, revenueData, departmentData, liveActivities, mockAppointments, mockPatients } from '@/lib/mock-data'
import { motion } from 'framer-motion'

const kpiCards = [
  { label: "Today's Patients", labelAr: 'مرضى اليوم', value: dashboardKPIs.todayPatients, icon: Users, color: 'text-[#038387]', bg: 'bg-[#038387]/10', change: '+8%', up: true },
  { label: 'Appointments', labelAr: 'المواعيد', value: dashboardKPIs.todayAppointments, icon: CalendarDays, color: 'text-emerald-600', bg: 'bg-emerald-500/10', change: '+5%', up: true },
  { label: "Today's Revenue", labelAr: 'إيرادات اليوم', value: `$${dashboardKPIs.todayRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-500/10', change: '+12.5%', up: true },
  { label: 'Outstanding Bills', labelAr: 'فواتير معلقة', value: `$${dashboardKPIs.outstandingBills.toLocaleString()}`, icon: CreditCard, color: 'text-rose-600', bg: 'bg-rose-500/10', change: '-3%', up: false },
  { label: 'Bed Occupancy', labelAr: 'شغل الأسرة', value: `${dashboardKPIs.bedOccupancy}%`, icon: BedDouble, color: 'text-violet-600', bg: 'bg-violet-500/10', change: '+2.1%', up: true },
  { label: 'Lab Tests', labelAr: 'تحاليل', value: 24, icon: TestTubes, color: 'text-cyan-600', bg: 'bg-cyan-500/10', change: '+15%', up: true },
  { label: 'Insurance Claims', labelAr: 'مطالبات التأمين', value: dashboardKPIs.insuranceClaims, icon: Shield, color: 'text-teal-600', bg: 'bg-teal-500/10', change: '+7%', up: true },
  { label: 'Avg Wait Time', labelAr: 'متوسط الانتظار', value: `${dashboardKPIs.avgWaitTime} min`, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-500/10', change: '-5%', up: false },
]

const liveActivityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  CalendarDays, FlaskConical: TestTubes, CreditCard, AlertTriangle, FileText, BedDouble, Activity, CalendarDays,
}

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

export function DashboardPage() {
  const { language, setCurrentPage, setSelectedPatientId, setSelectedDoctorId, openPatientDialog, openAppointmentDialog, openLabOrderDialog, openPrescriptionDialog } = useAppStore()
  const isAr = language === 'ar'

  const todayAppointments = mockAppointments.filter(a => a.date === '2025-01-15' && a.status !== 'cancelled' && a.status !== 'no-show')
  const criticalPatients = mockPatients.filter(p => p.status === 'critical')

  const hour = new Date().getHours()
  const greeting = hour < 12 ? (isAr ? 'صباح الخير' : 'Good Morning') : hour < 17 ? (isAr ? 'مساء الخير' : 'Good Afternoon') : (isAr ? 'مساء الخير' : 'Good Evening')
  const today = new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{greeting}, Dr. Emily</h1>
          <p className="text-muted-foreground text-sm mt-1">{today}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-medical-pulse" />
            {isAr ? 'النظام يعمل' : 'System Online'}
          </Badge>
        </div>
      </div>

      {/* Alert Banner */}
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
          <Button size="sm" variant="outline" className="shrink-0 border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 h-8 text-xs"
            onClick={() => { setSelectedPatientId('P004'); setCurrentPage('patient-detail') }}>
            {isAr ? 'عرض التفاصيل' : 'View Details'}
          </Button>
        </motion.div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="medical-card kpi-card card-shine cursor-pointer hover:border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground font-medium">{isAr ? kpi.labelAr : kpi.label}</p>
                      <p className="text-2xl font-bold tracking-tight">{kpi.value}</p>
                      <div className="flex items-center gap-1">
                        {kpi.up ? (
                          <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3 text-rose-500" />
                        )}
                        <span className={`text-xs font-medium ${kpi.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {kpi.change}
                        </span>
                      </div>
                    </div>
                    <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">{isAr ? 'الإيرادات والمصروفات' : 'Revenue & Expenses'}</CardTitle>
                <CardDescription className="text-xs mt-0.5">{isAr ? 'الأشهر الـ 12 الماضية' : 'Last 12 months overview'}</CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{dashboardKPIs.monthlyGrowth}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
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
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid oklch(0.91 0.005 180)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#038387" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} name={isAr ? 'الإيرادات' : 'Revenue'} />
                  <Area type="monotone" dataKey="expenses" stroke="#f97316" fillOpacity={1} fill="url(#colorExpenses)" strokeWidth={2} name={isAr ? 'المصروفات' : 'Expenses'} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Department Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">{isAr ? 'توزيع الأقسام' : 'Department Distribution'}</CardTitle>
            <CardDescription className="text-xs mt-0.5">{isAr ? 'المرضى حسب القسم' : 'Patients by department'}</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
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
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid oklch(0.91 0.005 180)',
                      fontSize: '12px',
                    }}
                  />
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

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <Card className="lg:col-span-2">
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
        <Card>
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
      </div>

      {/* Quick Actions Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: isAr ? 'تسجيل مريض جديد' : 'New Patient', icon: Users, color: 'bg-gradient-to-br from-[#038387] to-[#04a0a5]', onClick: openPatientDialog },
          { label: isAr ? 'موعد جديد' : 'New Appointment', icon: CalendarDays, color: 'bg-gradient-to-br from-emerald-500 to-emerald-600', onClick: openAppointmentDialog },
          { label: isAr ? 'وصفة طبية' : 'Prescription', icon: FileText, color: 'bg-gradient-to-br from-violet-500 to-violet-600', onClick: openPrescriptionDialog },
          { label: isAr ? 'طلب تحليل' : 'Lab Order', icon: TestTubes, color: 'bg-gradient-to-br from-cyan-500 to-cyan-600', onClick: openLabOrderDialog },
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

      {/* AI Insights Card */}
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
                desc: isAr ? '3 نتائج تحاليل خارج النطاق الطبيعي تحتاج مراجعة فورية' : '3 lab results outside normal range need immediate review',
                count: 3,
                color: 'text-rose-600',
              },
              {
                title: isAr ? 'المتابعة المطلوبة' : 'Follow-up Required',
                desc: isAr ? '5 مرضى بحاجة لموعد متابعة هذا الأسبوع' : '5 patients need follow-up appointments this week',
                count: 5,
                color: 'text-amber-600',
              },
              {
                title: isAr ? 'الأدوية المنخفضة' : 'Low Stock Medicines',
                desc: isAr ? '2 أدوية تحت مستوى الحد الأدنى، تحتاج إعادة طلب' : '2 medicines below minimum stock level, reorder needed',
                count: 2,
                color: 'text-orange-600',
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
    </div>
  )
}
