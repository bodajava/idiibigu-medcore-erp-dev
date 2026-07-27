'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Bell, BellOff, BellRing, CalendarDays, TestTubes, CreditCard,
  AlertTriangle, CheckCircle2, Clock, Info, AlertCircle,
  ChevronRight, Eye, Pill, BedDouble, Settings, Trash2,
  Volume2, VolumeX, Search, SlidersHorizontal, ListFilter,
  Zap, Shield, MessageSquare, Monitor, Inbox, CircleDot
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo } from 'react'
import { toast } from 'sonner'

/* ─── Types ─── */

interface Notification {
  id: number
  type: 'critical' | 'warning' | 'info' | 'success'
  category: 'alert' | 'message' | 'system'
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

/* ─── Mock Notification Data ─── */

const mockNotifications: Notification[] = [
  // Today - Alerts
  { id: 1, type: 'critical', category: 'alert', title: 'Critical Patient Alert', titleAr: 'تنبيه مريض حالة حرجة', message: 'James Wilson - ER Room 1 - Vital signs unstable. Immediate attention required.', messageAr: 'جيمس ويلسون - غرفة الطوارئ 1 - علامات حيوية غير مستقرة. يتطلب اهتماماً فورياً.', time: '2 min ago', date: '2025-01-15', group: 'today', read: false, action: 'View Patient', actionAr: 'عرض المريض', sender: 'ICU Monitor' },
  { id: 2, type: 'warning', category: 'alert', title: 'Abnormal Lab Result', titleAr: 'نتيجة مختبر غير طبيعية', message: 'HbA1c for Ahmed Al-Rashid: 7.8% (Ref: <6.5%). Above target range.', messageAr: 'HbA1c لأحمد الراشد: 7.8% (المعدل: <6.5%). فوق النطاق المستهدف.', time: '20 min ago', date: '2025-01-15', group: 'today', read: false, action: 'Review', actionAr: 'مراجعة', sender: 'Lab System' },
  { id: 3, type: 'critical', category: 'alert', title: 'Medication Interaction Warning', titleAr: 'تحذير تفاعل دوائي', message: 'Potential drug interaction detected for Sarah Johnson - Warfarin + Aspirin.', messageAr: 'تم اكتشاف تفاعل دوائي محتمل لسارة جونسون - الوارفارين + الأسبرين.', time: '35 min ago', date: '2025-01-15', group: 'today', read: false, action: 'View Details', actionAr: 'عرض التفاصيل', sender: 'Pharmacy' },
  { id: 4, type: 'warning', category: 'alert', title: 'Overdue Invoice', titleAr: 'فاتورة متأخرة', message: 'Invoice INV005 for Maria Garcia ($350) is now 5 days overdue.', messageAr: 'فاتورة INV005 لماريا غارسيا ($350) متأخرة الآن 5 أيام.', time: '1 hr ago', date: '2025-01-15', group: 'today', read: false, action: 'Send Reminder', actionAr: 'إرسال تذكير', sender: 'Billing' },

  // Today - Messages
  { id: 5, type: 'info', category: 'message', title: 'Lab Results Ready', titleAr: 'نتائج المختبر جاهزة', message: 'CBC results approved for Fatima Hassan. All values within normal range.', messageAr: 'تمت الموافقة على نتائج CBC لفاتمة حسن. جميع القيم ضمن المعدل الطبيعي.', time: '15 min ago', date: '2025-01-15', group: 'today', read: false, action: 'View Results', actionAr: 'عرض النتائج', sender: 'Lab System' },
  { id: 6, type: 'success', category: 'message', title: 'Payment Received', titleAr: 'تم استلام دفعة', message: 'Payment of $750 received from Sarah Johnson via BlueCross Premium insurance.', messageAr: 'تم استلام دفعة $750 من سارة جونسون عبر تأمين BlueCross Premium.', time: '45 min ago', date: '2025-01-15', group: 'today', read: true, sender: 'Billing' },
  { id: 7, type: 'info', category: 'message', title: 'Appointment Starting', titleAr: 'موعد على وشك البدء', message: 'Sarah Johnson - Cardiology consultation with Dr. Emily Carter in Room 101.', messageAr: 'سارة جونسون - استشارة قلبية مع د. إيميلي كارتر في غرفة 101.', time: '30 min ago', date: '2025-01-15', group: 'today', read: true, action: 'Go to Room', actionAr: 'الذهاب للغرفة', sender: 'Scheduler' },
  { id: 8, type: 'success', category: 'message', title: 'New Prescription Created', titleAr: 'تم إنشاء وصفة جديدة', message: 'Prescription RX003 created for James Wilson by Dr. Emily Carter.', messageAr: 'تم إنشاء وصفة RX003 لجيمس ويلسون بواسطة د. إيميلي كارتر.', time: '1 hr ago', date: '2025-01-15', group: 'today', read: true, action: 'View', actionAr: 'عرض', sender: 'Pharmacy' },

  // Today - System
  { id: 9, type: 'success', category: 'system', title: 'Room Ready', titleAr: 'الغرفة جاهزة', message: 'OR-1 has been cleaned and is now ready for the next surgery.', messageAr: 'تم تنظيف غرفة العمليات OR-1 وهي الآن جاهزة للعملية القادمة.', time: '1.5 hr ago', date: '2025-01-15', group: 'today', read: true, sender: 'Housekeeping' },
  { id: 10, type: 'info', category: 'system', title: 'Staff Meeting Reminder', titleAr: 'تذكير اجتماع الموظفين', message: 'Weekly staff meeting starts in 30 minutes. Conference Room B.', messageAr: 'الاجتماع الأسبوعي للموظفين يبدأ بعد 30 دقيقة. قاعة الاجتماعات B.', time: '2 hr ago', date: '2025-01-15', group: 'today', read: true, action: 'Join Meeting', actionAr: 'انضمام', sender: 'Admin' },

  // Yesterday
  { id: 11, type: 'info', category: 'message', title: 'Appointment Cancelled', titleAr: 'تم إلغاء موعد', message: 'Olivia Brown cancelled Dermatology consultation with Dr. Omar Abdel Nasser.', messageAr: 'ألغت أوليفيا براون استشارة الجلدية مع د. عمر عبد الناصر.', time: 'Yesterday, 10:15', date: '2025-01-14', group: 'yesterday', read: true, sender: 'Scheduler' },
  { id: 12, type: 'warning', category: 'alert', title: 'No Show', titleAr: 'لم يحضر', message: 'Ahmed Al-Rashid missed Orthopedic follow-up appointment.', messageAr: 'أحمد الراشيد لم يحضر موعد المتابعة العظمية.', time: 'Yesterday, 11:30', date: '2025-01-14', group: 'yesterday', read: true, action: 'Reschedule', actionAr: 'إعادة جدولة', sender: 'Scheduler' },
  { id: 13, type: 'info', category: 'system', title: 'Lab Order', titleAr: 'طلب مختبر', message: 'Thyroid Panel ordered for Fatima Hassan by Dr. Omar Abdel Nasser.', messageAr: 'تم طلب لوحة الغدة الدرقية لفاتمة حسن بواسطة د. عمر عبد الناصر.', time: 'Yesterday, 15:30', date: '2025-01-14', group: 'yesterday', read: true, sender: 'Lab System' },
  { id: 14, type: 'success', category: 'system', title: 'System Update', titleAr: 'تحديث النظام', message: 'MedCore ERP v2.4.1 successfully deployed. New features: AI Assistant, improved reporting.', messageAr: 'تم نشر MedCore ERP v2.4.1 بنجاح. ميزات جديدة: مساعد الذكاء الاصطناعي، تقارير محسنة.', time: 'Yesterday, 22:00', date: '2025-01-14', group: 'yesterday', read: true, sender: 'System' },

  // Earlier
  { id: 15, type: 'success', category: 'message', title: 'Insurance Claim Approved', titleAr: 'تمت الموافقة على مطالبة التأمين', message: 'BlueCross approved claim #BC-2025-0142 for $2,500 (Ahmed Al-Rashid).', messageAr: 'وافقت BlueCross على المطالبة #BC-2025-0142 بمبلغ $2,500 (أحمد الراشد).', time: 'Jan 12, 09:30', date: '2025-01-12', group: 'earlier', read: true, sender: 'Insurance' },
  { id: 16, type: 'info', category: 'system', title: 'Monthly Report Ready', titleAr: 'التقرير الشهري جاهز', message: 'December 2024 financial and operational report is ready for review.', messageAr: 'التقرير المالي والتشغيلي لديسمبر 2024 جاهز للمراجعة.', time: 'Jan 10, 08:00', date: '2025-01-10', group: 'earlier', read: true, action: 'View Report', actionAr: 'عرض التقرير', sender: 'Reports' },
  { id: 17, type: 'success', category: 'system', title: 'Backup Complete', titleAr: 'تم النسخ الاحتياطي', message: 'Weekly backup completed successfully. Next scheduled: Jan 17, 2025.', messageAr: 'اكتمل النسخ الاحتياطي الأسبوعي بنجاح. التالي المجدول: 17 يناير 2025.', time: 'Jan 8, 03:00', date: '2025-01-08', group: 'earlier', read: true, sender: 'System' },
  { id: 18, type: 'info', category: 'system', title: 'License Renewal Reminder', titleAr: 'تذكير تجديد الترخيص', message: 'System license expires on Dec 31, 2025. Contact admin for renewal.', messageAr: 'ينتهي ترخيص النظام في 31 ديسمبر 2025. تواصل مع المسؤول للتجديد.', time: 'Jan 5, 10:00', date: '2025-01-05', group: 'earlier', read: true, action: 'Renew License', actionAr: 'تجديد الترخيص', sender: 'System' },
]

/* ─── Type Config ─── */

function getTypeConfig(type: string) {
  const map: Record<string, {
    icon: typeof Bell
    color: string
    bg: string
    border: string
    label: string
    labelAr: string
  }> = {
    critical: {
      icon: AlertTriangle,
      color: 'text-rose-600',
      bg: 'bg-rose-500/10',
      border: 'border-l-rose-500',
      label: 'Critical',
      labelAr: 'حرج',
    },
    warning: {
      icon: AlertCircle,
      color: 'text-amber-600',
      bg: 'bg-amber-500/10',
      border: 'border-l-amber-500',
      label: 'Warning',
      labelAr: 'تحذير',
    },
    info: {
      icon: Info,
      color: 'text-cyan-600',
      bg: 'bg-cyan-500/10',
      border: 'border-l-cyan-500',
      label: 'Info',
      labelAr: 'معلومات',
    },
    success: {
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-500/10',
      border: 'border-l-emerald-500',
      label: 'Success',
      labelAr: 'نجاح',
    },
  }
  return (
    map[type] || {
      icon: Bell,
      color: 'text-gray-600',
      bg: 'bg-gray-500/10',
      border: 'border-l-gray-400',
      label: 'Unknown',
      labelAr: 'غير معروف',
    }
  )
}

/* ─── Main Component ─── */

export function NotificationsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'alert' | 'message' | 'system'>('all')
  const [compact, setCompact] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // Actions
  const markAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    toast.success(
      isAr ? 'تم تحديد الكل كمقروء' : 'All notifications marked as read'
    )
  }

  const deleteNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  // Filtered notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const matchesCategory =
        categoryFilter === 'all' || n.category === categoryFilter
      const matchesSearch =
        searchQuery === '' ||
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.titleAr.includes(searchQuery) ||
        n.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.messageAr.includes(searchQuery)
      return matchesCategory && matchesSearch
    })
  }, [notifications, categoryFilter, searchQuery])

  const todayNotifs = filteredNotifications.filter((n) => n.group === 'today')
  const yesterdayNotifs = filteredNotifications.filter(
    (n) => n.group === 'yesterday'
  )
  const earlierNotifs = filteredNotifications.filter((n) => n.group === 'earlier')

  // Category stats for header cards
  const stats = useMemo(() => {
    const unread = notifications.filter((n) => !n.read)
    return {
      critical: unread.filter((n) => n.type === 'critical').length,
      warning: unread.filter((n) => n.type === 'warning').length,
      info: unread.filter((n) => n.type === 'info').length,
      success: unread.filter((n) => n.type === 'success').length,
    }
  }, [notifications])

  const categoryTabs = [
    {
      id: 'all' as const,
      label: isAr ? 'الكل' : 'All',
      icon: Inbox,
      count: notifications.length,
    },
    {
      id: 'alert' as const,
      label: isAr ? 'التنبيهات' : 'Alerts',
      icon: Zap,
      count: notifications.filter((n) => n.category === 'alert' && !n.read).length,
    },
    {
      id: 'message' as const,
      label: isAr ? 'الرسائل' : 'Messages',
      icon: MessageSquare,
      count: notifications.filter((n) => n.category === 'message' && !n.read).length,
    },
    {
      id: 'system' as const,
      label: isAr ? 'النظام' : 'System',
      icon: Monitor,
      count: notifications.filter((n) => n.category === 'system' && !n.read).length,
    },
  ]

  // ─── Render single notification ───
  const renderNotification = (notif: Notification, index: number) => {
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
          transition={{ delay: index * 0.03 }}
          className={`flex items-center gap-2.5 px-3 py-2 hover:bg-muted/30 transition-colors border-l-3 ${typeInfo.border} ${!notif.read ? 'bg-[#038387]/[0.03]' : ''}`}
        >
          <div
            className={`w-7 h-7 rounded-lg ${typeInfo.bg} flex items-center justify-center shrink-0`}
          >
            <Icon className={`w-3.5 h-3.5 ${typeInfo.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p
                className={`text-xs truncate ${
                  !notif.read ? 'font-semibold' : 'font-medium'
                }`}
              >
                {isAr ? notif.titleAr : notif.title}
              </p>
              {!notif.read && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#038387] shrink-0" />
              )}
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground shrink-0">
            {notif.time}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            {!notif.read && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => markAsRead(notif.id)}
              >
                <Eye className="w-3 h-3" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => deleteNotification(notif.id)}
            >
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
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: isAr ? -20 : 20, height: 0 }}
        transition={{ delay: index * 0.04, type: 'spring', stiffness: 350, damping: 30 }}
        className={`flex items-start gap-3 px-4 py-3.5 hover:bg-muted/30 transition-colors border-l-4 ${typeInfo.border} ${
          !notif.read ? 'bg-[#038387]/[0.03]' : ''
        } ${notif.type === 'critical' ? 'animate-subtle-pulse' : ''}`}
      >
        <div
          className={`w-10 h-10 rounded-xl ${typeInfo.bg} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <Icon className={`w-4 h-4 ${typeInfo.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p
              className={`text-sm ${!notif.read ? 'font-semibold' : 'font-medium'}`}
            >
              {isAr ? notif.titleAr : notif.title}
            </p>
            {!notif.read && (
              <span className="w-2 h-2 rounded-full bg-[#038387] shrink-0 animate-pulse" />
            )}
            <Badge
              variant="outline"
              className={`text-[9px] px-1.5 py-0 ${typeInfo.bg} ${typeInfo.color} border-0`}
            >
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
              <Button
                variant="ghost"
                size="sm"
                className="h-5 text-[10px] px-2 text-[#038387] hover:text-[#038387]/80 hover:bg-[#038387]/10"
              >
                {isAr ? notif.actionAr : notif.action}
                <ChevronRight className="w-3 h-3 ms-0.5" />
              </Button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {!notif.read && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 hover:bg-[#038387]/10"
              onClick={() => markAsRead(notif.id)}
            >
              <Eye className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => deleteNotification(notif.id)}
          >
            <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
          </Button>
        </div>
      </motion.div>
    )
  }

  // ─── Render group ───
  const renderGroup = (title: string, items: Notification[]) => {
    if (items.length === 0) return null
    return (
      <div>
        <div
          className={`flex items-center justify-between ${
            compact ? 'px-3' : 'px-4'
          } py-2`}
        >
          <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            {title}
          </h3>
          <Badge variant="secondary" className="text-[10px]">
            {items.length}
          </Badge>
        </div>
        <div className="divide-y">
          <AnimatePresence mode="popLayout">
            {items.map((n, i) => renderNotification(n, i))}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-[#038387]/10 flex items-center justify-center shadow-sm">
              <Bell className="w-6 h-6 text-[#038387]" />
            </div>
            {unreadCount > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -end-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-background"
              >
                {unreadCount}
              </motion.div>
            )}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {isAr ? 'مركز الإشعارات' : 'Notification Center'}
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isAr
                ? `${unreadCount} إشعار غير مقروء`
                : `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCompact(!compact)}
            className={compact ? 'bg-[#038387]/10 border-[#038387]/20' : ''}
          >
            <SlidersHorizontal className="w-4 h-4 me-1.5" />
            {compact
              ? isAr
                ? 'مفصل'
                : 'Detailed'
              : isAr
                ? 'مضغوط'
                : 'Compact'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={soundEnabled ? '' : 'text-muted-foreground'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </Button>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCircle2 className="w-4 h-4 me-2" />
              {isAr ? 'تحديد الكل كمقروء' : 'Mark All Read'}
            </Button>
          )}
        </div>
      </div>

      {/* Notification Type Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: isAr ? 'حرج' : 'Critical',
            value: stats.critical,
            icon: AlertTriangle,
            color: 'text-rose-600',
            bg: 'bg-rose-500/10',
          },
          {
            label: isAr ? 'تحذير' : 'Warning',
            value: stats.warning,
            icon: AlertCircle,
            color: 'text-amber-600',
            bg: 'bg-amber-500/10',
          },
          {
            label: isAr ? 'معلومات' : 'Info',
            value: stats.info,
            icon: Info,
            color: 'text-cyan-600',
            bg: 'bg-cyan-500/10',
          },
          {
            label: isAr ? 'نجاح' : 'Success',
            value: stats.success,
            icon: CheckCircle2,
            color: 'text-emerald-600',
            bg: 'bg-emerald-500/10',
          },
        ].map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <Card className="medical-card cursor-pointer hover:border-primary/20">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}
                    >
                      <Icon className={`w-4 h-4 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold tabular-nums">
                        {stat.value}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Category Tabs & Filters */}
      <Card className="medical-card">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <Tabs
              value={categoryFilter}
              onValueChange={(v) =>
                setCategoryFilter(v as 'all' | 'alert' | 'message' | 'system')
              }
            >
              <TabsList className="h-auto gap-1 bg-muted/50 p-1 flex-wrap">
                {categoryTabs.map((ct) => {
                  const Icon = ct.icon
                  return (
                    <TabsTrigger
                      key={ct.id}
                      value={ct.id}
                      className="text-xs gap-1.5 px-3 py-1.5 data-[state=active]:bg-[#038387] data-[state=active]:text-white"
                    >
                      <Icon className="w-3 h-3" />
                      {ct.label}
                      {ct.count > 0 && (
                        <Badge
                          variant="secondary"
                          className={`text-[9px] px-1 py-0 ms-0.5 ${
                            categoryFilter === ct.id
                              ? 'bg-white/20 text-white'
                              : ''
                          }`}
                        >
                          {ct.count}
                        </Badge>
                      )}
                    </TabsTrigger>
                  )
                })}
              </TabsList>
            </Tabs>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder={isAr ? 'بحث...' : 'Search...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 text-xs pl-8 w-48"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification List */}
      <Card className="medical-card">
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
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-20 h-20 rounded-3xl bg-muted/30 flex items-center justify-center mb-5">
                  {searchQuery ? (
                    <Search className="w-10 h-10 text-muted-foreground/20" />
                  ) : (
                    <BellOff className="w-10 h-10 text-muted-foreground/20" />
                  )}
                </div>
                <h3 className="text-base font-semibold text-muted-foreground mb-1">
                  {searchQuery
                    ? isAr
                      ? 'لا توجد نتائج'
                      : 'No results found'
                    : isAr
                      ? 'لا توجد إشعارات'
                      : 'No notifications'}
                </h3>
                <p className="text-sm text-muted-foreground/60 max-w-xs">
                  {searchQuery
                    ? isAr
                      ? 'حاول البحث بكلمات مختلفة'
                      : 'Try different search terms'
                    : isAr
                      ? 'جميع الإشعارات تمت قراءتها أو لا توجد إشعارات'
                      : 'All notifications have been read or there are no notifications'}
                </p>
                {!searchQuery && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => setCategoryFilter('all')}
                  >
                    <CircleDot className="w-4 h-4 me-2" />
                    {isAr ? 'عرض الكل' : 'View All'}
                  </Button>
                )}
              </motion.div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
