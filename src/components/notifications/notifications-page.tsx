'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Bell, BellOff, CalendarDays, TestTubes, CreditCard, AlertTriangle,
  CheckCircle2, Clock, Info, AlertCircle, ChevronRight, Eye,
  Pill, BedDouble, Settings, Trash2, Filter, Volume2, VolumeX,
  Search, SlidersHorizontal, ListFilter
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo } from 'react'

interface Notification {
  id: number
  type: 'appointment' | 'lab' | 'billing' | 'system' | 'critical' | 'prescription' | 'room' | 'info'
  title: string
  titleAr: string
  message: string
  messageAr: string
  time: string
  date: string
  group: 'today' | 'yesterday' | 'earlier'
  read: boolean
  action?: string
  actionAr?: string
  sender?: string
}

const notifications: Notification[] = [
  // Today
  { id: 1, type: 'critical', title: 'Critical Patient Alert', titleAr: 'تنبيه مريض حالة حرجة', message: 'James Wilson - Chest pain, cardiac monitoring active. BNP test in progress.', messageAr: 'جيمس ويلسون - ألم في الصدر، مراقبة قلبية نشطة. اختبار BNP قيد التنفيذ.', time: '2 min ago', date: '2025-01-15', group: 'today', read: false, action: 'View Patient', actionAr: 'عرض المريض', sender: 'ICU Monitor' },
  { id: 2, type: 'lab', title: 'Lab Results Ready', titleAr: 'نتائج المختبر جاهزة', message: 'CBC results approved for Sarah Johnson. All values within normal range.', messageAr: 'تمت الموافقة على نتائج CBC لسارة جونسون. جميع القيم ضمن المعدل الطبيعي.', time: '15 min ago', date: '2025-01-15', group: 'today', read: false, action: 'View Results', actionAr: 'عرض النتائج', sender: 'Lab System' },
  { id: 3, type: 'lab', title: 'Abnormal Lab Result', titleAr: 'نتيجة مختبر غير طبيعية', message: 'HbA1c for Sarah Johnson: 7.8% (Ref: <6.5%). Above target range.', messageAr: 'HbA1c لسارة جونسون: 7.8% (المعدل: <6.5%). فوق النطاق المستهدف.', time: '20 min ago', date: '2025-01-15', group: 'today', read: false, action: 'Review', actionAr: 'مراجعة', sender: 'Lab System' },
  { id: 4, type: 'appointment', title: 'Appointment Starting', titleAr: 'موعد على وشك البدء', message: 'Sarah Johnson - Cardiology consultation with Dr. Emily Carter in Room 101.', messageAr: 'سارة جونسون - استشارة قلبية مع د. إيميلي كارتر في غرفة 101.', time: '30 min ago', date: '2025-01-15', group: 'today', read: true, action: 'Go to Room', actionAr: 'الذهاب للغرفة', sender: 'Scheduler' },
  { id: 5, type: 'billing', title: 'Payment Received', titleAr: 'تم استلام دفعة', message: 'Payment of $750 received from Sarah Johnson via BlueCross Premium insurance.', messageAr: 'تم استلام دفعة $750 من سارة جونسون عبر تأمين BlueCross Premium.', time: '45 min ago', date: '2025-01-15', group: 'today', read: true, sender: 'Billing' },
  { id: 6, type: 'prescription', title: 'New Prescription', titleAr: 'وصفة طبية جديدة', message: 'Prescription RX003 created for James Wilson by Dr. Emily Carter.', messageAr: 'تم إنشاء وصفة RX003 لجيمس ويلسون بواسطة د. إيميلي كارتر.', time: '1 hr ago', date: '2025-01-15', group: 'today', read: true, action: 'View', actionAr: 'عرض', sender: 'Pharmacy' },
  { id: 7, type: 'room', title: 'Room Ready', titleAr: 'الغرفة جاهزة', message: 'OR-1 has been cleaned and is now ready for the next surgery.', messageAr: 'تم تنظيف غرفة العمليات OR-1 وهي الآن جاهزة للعملية القادمة.', time: '1.5 hr ago', date: '2025-01-15', group: 'today', read: true, sender: 'Housekeeping' },
  { id: 16, type: 'info', title: 'Staff Meeting Reminder', titleAr: 'تذكير اجتماع الموظفين', message: 'Weekly staff meeting starts in 30 minutes. Conference Room B.', messageAr: 'الاجتماع الأسبوعي للموظفين يبدأ بعد 30 دقيقة. قاعة الاجتماعات B.', time: '2 hr ago', date: '2025-01-15', group: 'today', read: true, action: 'Join Meeting', actionAr: 'انضمام', sender: 'Admin' },

  // Yesterday
  { id: 8, type: 'appointment', title: 'Appointment Cancelled', titleAr: 'تم إلغاء موعد', message: 'Olivia Brown cancelled Dermatology consultation with Dr. Omar Abdel Nasser.', messageAr: 'ألغت أوليفيا براون استشارة الجلدية مع د. عمر عبد الناصر.', time: 'Yesterday, 10:15', date: '2025-01-14', group: 'yesterday', read: true, sender: 'Scheduler' },
  { id: 9, type: 'appointment', title: 'No Show', titleAr: 'لم يحضر', message: 'Ahmed Al-Rashid missed Orthopedic follow-up appointment.', messageAr: 'أحمد الراشيد لم يحضر موعد المتابعة العظمية.', time: 'Yesterday, 11:30', date: '2025-01-14', group: 'yesterday', read: true, action: 'Reschedule', actionAr: 'إعادة جدولة', sender: 'Scheduler' },
  { id: 10, type: 'billing', title: 'Overdue Invoice', titleAr: 'فاتورة متأخرة', message: 'Invoice INV005 for Maria Garcia ($350) is now 5 days overdue.', messageAr: 'فاتورة INV005 لماريا غارسيا ($350) متأخرة الآن 5 أيام.', time: 'Yesterday, 14:00', date: '2025-01-14', group: 'yesterday', read: true, action: 'Send Reminder', actionAr: 'إرسال تذكير', sender: 'Billing' },
  { id: 11, type: 'lab', title: 'Lab Order', titleAr: 'طلب مختبر', message: 'Thyroid Panel ordered for Fatima Hassan by Dr. Omar Abdel Nasser.', messageAr: 'تم طلب لوحة الغدة الدرقية لفاتمة حسن بواسطة د. عمر عبد الناصر.', time: 'Yesterday, 15:30', date: '2025-01-14', group: 'yesterday', read: true, sender: 'Lab System' },
  { id: 12, type: 'system', title: 'System Update', titleAr: 'تحديث النظام', message: 'MedERP v2.4.1 successfully deployed. New features: AI Assistant, improved reporting.', messageAr: 'تم نشر MedERP v2.4.1 بنجاح. ميزات جديدة: مساعد الذكاء الاصطناعي، تقارير محسنة.', time: 'Yesterday, 22:00', date: '2025-01-14', group: 'yesterday', read: true, sender: 'System' },

  // Earlier
  { id: 13, type: 'billing', title: 'Insurance Claim Approved', titleAr: 'تمت الموافقة على مطالبة التأمين', message: 'BlueCross approved claim #BC-2025-0142 for $2,500 (Ahmed Al-Rashid).', messageAr: 'وافقت BlueCross على المطالبة #BC-2025-0142 بمبلغ $2,500 (أحمد الراشد).', time: 'Jan 12, 09:30', date: '2025-01-12', group: 'earlier', read: true, sender: 'Insurance' },
  { id: 14, type: 'info', title: 'Monthly Report Ready', titleAr: 'التقرير الشهري جاهز', message: 'December 2024 financial and operational report is ready for review.', messageAr: 'التقرير المالي والتشغيلي لديسمبر 2024 جاهز للمراجعة.', time: 'Jan 10, 08:00', date: '2025-01-10', group: 'earlier', read: true, action: 'View Report', actionAr: 'عرض التقرير', sender: 'Reports' },
  { id: 15, type: 'system', title: 'Backup Complete', titleAr: 'تم النسخ الاحتياطي', message: 'Weekly backup completed successfully. Next scheduled: Jan 17, 2025.', messageAr: 'اكتمل النسخ الاحتياطي الأسبوعي بنجاح. التالي المجدول: 17 يناير 2025.', time: 'Jan 8, 03:00', date: '2025-01-08', group: 'earlier', read: true, sender: 'System' },
]

function getTypeConfig(type: string) {
  const map: Record<string, { icon: typeof Bell; color: string; bg: string; border: string; label: string; labelAr: string }> = {
    appointment: { icon: CalendarDays, color: 'text-[#038387]', bg: 'bg-[#038387]/10', border: 'border-l-[#038387]', label: 'Appointment', labelAr: 'موعد' },
    lab: { icon: TestTubes, color: 'text-cyan-600', bg: 'bg-cyan-500/10', border: 'border-l-cyan-500', label: 'Lab', labelAr: 'مختبر' },
    billing: { icon: CreditCard, color: 'text-emerald-600', bg: 'bg-emerald-500/10', border: 'border-l-emerald-500', label: 'Billing', labelAr: 'فواتير' },
    system: { icon: Settings, color: 'text-gray-600', bg: 'bg-gray-500/10', border: 'border-l-gray-400', label: 'System', labelAr: 'نظام' },
    critical: { icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-500/10', border: 'border-l-rose-500', label: 'Critical', labelAr: 'حرج' },
    prescription: { icon: Pill, color: 'text-violet-600', bg: 'bg-violet-500/10', border: 'border-l-violet-500', label: 'Rx', labelAr: 'وصفة' },
    room: { icon: BedDouble, color: 'text-amber-600', bg: 'bg-amber-500/10', border: 'border-l-amber-500', label: 'Room', labelAr: 'غرفة' },
    info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-500/10', border: 'border-l-blue-500', label: 'Info', labelAr: 'معلومات' },
  }
  return map[type] || { icon: Bell, color: 'text-gray-600', bg: 'bg-gray-500/10', border: 'border-l-gray-400', label: 'Unknown', labelAr: 'غير معروف' }
}

export function NotificationsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [notificationsState, setNotificationsState] = useState(notifications)
  const [readFilter, setReadFilter] = useState<'all' | 'unread'>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [compact, setCompact] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const markAsRead = (id: number) => {
    setNotificationsState(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const markAllRead = () => {
    setNotificationsState(prev => prev.map(n => ({ ...n, read: true })))
  }

  const deleteNotification = (id: number) => {
    setNotificationsState(prev => prev.filter(n => n.id !== id))
  }

  const unreadCount = notificationsState.filter(n => !n.read).length

  const filteredNotifications = useMemo(() => {
    return notificationsState.filter(n => {
      const matchesRead = readFilter === 'all' || !n.read
      const matchesType = typeFilter === 'all' || n.type === typeFilter
      const matchesSearch = searchQuery === '' ||
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.titleAr.includes(searchQuery) ||
        n.message.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesRead && matchesType && matchesSearch
    })
  }, [notificationsState, readFilter, typeFilter, searchQuery])

  const todayNotifs = filteredNotifications.filter(n => n.group === 'today')
  const yesterdayNotifs = filteredNotifications.filter(n => n.group === 'yesterday')
  const earlierNotifs = filteredNotifications.filter(n => n.group === 'earlier')

  // Count per type for filter badges
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    notificationsState.forEach(n => {
      counts[n.type] = (counts[n.type] || 0) + 1
    })
    return counts
  }, [notificationsState])

  const typeFilters = [
    { id: 'all', label: isAr ? 'الكل' : 'All', icon: ListFilter },
    { id: 'critical', label: isAr ? 'حرج' : 'Critical', icon: AlertTriangle },
    { id: 'appointment', label: isAr ? 'موعد' : 'Appointment', icon: CalendarDays },
    { id: 'lab', label: isAr ? 'مختبر' : 'Lab', icon: TestTubes },
    { id: 'billing', label: isAr ? 'فواتير' : 'Billing', icon: CreditCard },
    { id: 'prescription', label: isAr ? 'وصفة' : 'Rx', icon: Pill },
    { id: 'system', label: isAr ? 'نظام' : 'System', icon: Settings },
    { id: 'info', label: isAr ? 'معلومات' : 'Info', icon: Info },
  ]

  const renderNotification = (notif: Notification) => {
    const typeInfo = getTypeConfig(notif.type)
    const Icon = typeInfo.icon

    if (compact) {
      return (
        <motion.div
          key={notif.id}
          layout
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10, height: 0 }}
          className={`flex items-center gap-2.5 px-3 py-2 hover:bg-muted/30 transition-colors border-l-3 ${typeInfo.border} ${!notif.read ? 'bg-[#038387]/[0.03]' : ''}`}
        >
          <div className={`w-7 h-7 rounded-lg ${typeInfo.bg} flex items-center justify-center shrink-0`}>
            <Icon className={`w-3.5 h-3.5 ${typeInfo.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className={`text-xs truncate ${!notif.read ? 'font-semibold' : 'font-medium'}`}>
                {isAr ? notif.titleAr : notif.title}
              </p>
              {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-[#038387] shrink-0" />}
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground shrink-0">{notif.time}</span>
          <div className="flex items-center gap-0.5 shrink-0">
            {!notif.read && (
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => markAsRead(notif.id)}>
                <Eye className="w-3 h-3" />
              </Button>
            )}
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => deleteNotification(notif.id)}>
              <Trash2 className="w-3 h-3 text-muted-foreground" />
            </Button>
          </div>
        </motion.div>
      )
    }

    return (
      <motion.div
        key={notif.id}
        layout
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 10, height: 0 }}
        className={`flex items-start gap-3 px-4 ${compact ? 'py-2' : 'py-3.5'} hover:bg-muted/30 transition-colors border-l-4 ${typeInfo.border} ${!notif.read ? 'bg-[#038387]/[0.03]' : ''} ${notif.type === 'critical' ? 'badge-pulse-border' : ''}`}
      >
        <div className={`w-10 h-10 rounded-xl ${typeInfo.bg} flex items-center justify-center shrink-0 mt-0.5`}>
          <Icon className={`w-4 h-4 ${typeInfo.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className={`text-sm ${!notif.read ? 'font-semibold' : 'font-medium'}`}>
              {isAr ? notif.titleAr : notif.title}
            </p>
            {!notif.read && (
              <span className="w-2 h-2 rounded-full bg-[#038387] shrink-0 animate-pulse" />
            )}
            <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${typeInfo.bg} ${typeInfo.color} border-0`}>
              {isAr ? typeInfo.labelAr : typeInfo.label}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {isAr ? notif.messageAr : notif.message}
          </p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {notif.time}
            </span>
            {notif.sender && (
              <span className="text-[10px] text-muted-foreground/60">
                {notif.sender}
              </span>
            )}
            {notif.action && (
              <Button variant="ghost" size="sm" className="h-5 text-[10px] px-2 text-[#038387] hover:text-[#038387]/80 hover:bg-[#038387]/10">
                {isAr ? notif.actionAr : notif.action}
                <ChevronRight className="w-3 h-3 ms-0.5" />
              </Button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {!notif.read && (
            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#038387]/10" onClick={() => markAsRead(notif.id)}>
              <Eye className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteNotification(notif.id)}>
            <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
          </Button>
        </div>
      </motion.div>
    )
  }

  const renderGroup = (title: string, items: Notification[]) => {
    if (items.length === 0) return null
    return (
      <div>
        <div className={`flex items-center justify-between ${compact ? 'px-3' : 'px-4'} py-2`}>
          <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
          <Badge variant="secondary" className="text-[10px]">{items.length}</Badge>
        </div>
        <div className="divide-y">
          <AnimatePresence mode="popLayout">
            {items.map(renderNotification)}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#038387]/10 flex items-center justify-center shadow-sm">
            <Bell className="w-6 h-6 text-[#038387]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'مركز الإشعارات' : 'Notification Center'}</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isAr ? 'جميع التنبيهات والتحديثات' : 'All alerts and updates in one place'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCompact(!compact)}
            className={compact ? 'bg-[#038387]/10 border-[#038387]/20' : ''}
          >
            <SlidersHorizontal className="w-4 h-4 me-1.5" />
            {compact ? (isAr ? 'مفصل' : 'Detailed') : (isAr ? 'مضغوط' : 'Compact')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={soundEnabled ? '' : 'text-muted-foreground'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCircle2 className="w-4 h-4 me-2" />
              {isAr ? 'تحديد الكل كمقروء' : 'Mark All Read'}
            </Button>
          )}
        </div>
      </div>

      {/* Notification Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: isAr ? 'الإجمالي' : 'Total', value: notificationsState.length, icon: Bell, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
          { label: isAr ? 'غير مقروء' : 'Unread', value: unreadCount, icon: BellOff, color: 'text-amber-600', bg: 'bg-amber-500/10' },
          { label: isAr ? 'حرج' : 'Critical', value: notificationsState.filter(n => n.type === 'critical').length, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-500/10' },
          { label: isAr ? 'اليوم' : 'Today', value: todayNotifs.length, icon: CalendarDays, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
        ].map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="medical-card cursor-pointer hover:border-primary/20">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-4 h-4 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold tabular-nums">{stat.value}</p>
                      <p className="text-[10px] text-muted-foreground">{stat.label}</p>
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
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 overflow-x-auto flex-1 pb-1 sm:pb-0">
              {typeFilters.map((tf) => {
                const Icon = tf.icon
                return (
                  <Button
                    key={tf.id}
                    variant={typeFilter === tf.id ? 'default' : 'outline'}
                    size="sm"
                    className={`h-8 text-xs shrink-0 ${typeFilter === tf.id ? 'bg-[#038387] text-white hover:bg-[#038387]/90' : ''}`}
                    onClick={() => setTypeFilter(tf.id)}
                  >
                    <Icon className="w-3 h-3 me-1" />
                    {tf.label}
                    {tf.id !== 'all' && typeCounts[tf.id] && (
                      <Badge variant="secondary" className={`text-[9px] px-1 py-0 ms-1 ${typeFilter === tf.id ? 'bg-white/20 text-white' : ''}`}>
                        {typeCounts[tf.id]}
                      </Badge>
                    )}
                  </Button>
                )
              })}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder={isAr ? 'بحث...' : 'Search...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 text-xs pl-8 w-40"
                />
              </div>
              <Button
                variant={readFilter === 'unread' ? 'default' : 'outline'}
                size="sm"
                className={`h-8 text-xs ${readFilter === 'unread' ? 'bg-[#038387] text-white hover:bg-[#038387]/90' : ''}`}
                onClick={() => setReadFilter(readFilter === 'all' ? 'unread' : 'all')}
              >
                {readFilter === 'all'
                  ? (isAr ? `${unreadCount} غير مقروء` : `${unreadCount} unread`)
                  : (isAr ? 'عرض الكل' : 'Show All')
                }
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification List */}
      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            {renderGroup(isAr ? 'اليوم' : 'Today', todayNotifs)}
            {yesterdayNotifs.length > 0 && (
              <>
                <Separator />
                {renderGroup(isAr ? 'أمس' : 'Yesterday', yesterdayNotifs)}
              </>
            )}
            {earlierNotifs.length > 0 && (
              <>
                <Separator />
                {renderGroup(isAr ? 'أسبق' : 'Earlier', earlierNotifs)}
              </>
            )}
            {filteredNotifications.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                  <BellOff className="w-8 h-8 text-muted-foreground/30" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">
                  {searchQuery
                    ? (isAr ? 'لا توجد نتائج' : 'No results found')
                    : readFilter === 'unread'
                      ? (isAr ? 'لا إشعارات غير مقروءة' : 'No unread notifications')
                      : (isAr ? 'لا توجد إشعارات' : 'No notifications')
                  }
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  {searchQuery
                    ? (isAr ? 'حاول البحث بكلمات مختلفة' : 'Try different search terms')
                    : (isAr ? 'جميع الإشعارات تمت قراءتها' : 'All notifications have been read')
                  }
                </p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
