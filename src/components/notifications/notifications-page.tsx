'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Bell, BellOff, CalendarDays, TestTubes, CreditCard, AlertTriangle,
  CheckCircle2, Clock, Info, AlertCircle, X, ChevronRight, Eye,
  Mail, Stethoscope, Pill, BedDouble, Activity, Settings, Trash2
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'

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
}

const notifications: Notification[] = [
  // Today
  { id: 1, type: 'critical', title: 'Critical Patient Alert', titleAr: 'تنبيه مريض حالة حرجة', message: 'James Wilson - Chest pain, cardiac monitoring active. BNP test in progress.', messageAr: 'جيمس ويلسون - ألم في الصدر، مراقبة قلبية نشطة. اختبار BNP قيد التنفيذ.', time: '2 min ago', date: '2025-01-15', group: 'today', read: false, action: 'View Patient', actionAr: 'عرض المريض' },
  { id: 2, type: 'lab', title: 'Lab Results Ready', titleAr: 'نتائج المختبر جاهزة', message: 'CBC results approved for Sarah Johnson. All values within normal range.', messageAr: 'تمت الموافقة على نتائج CBC لسارة جونسون. جميع القيم ضمن المعدل الطبيعي.', time: '15 min ago', date: '2025-01-15', group: 'today', read: false, action: 'View Results', actionAr: 'عرض النتائج' },
  { id: 3, type: 'lab', title: 'Abnormal Lab Result', titleAr: 'نتيجة مختبر غير طبيعية', message: 'HbA1c for Sarah Johnson: 7.8% (Ref: <6.5%). Above target range.', messageAr: 'HbA1c لسارة جونسون: 7.8% (المعدل: <6.5%). فوق النطاق المستهدف.', time: '20 min ago', date: '2025-01-15', group: 'today', read: false, action: 'Review', actionAr: 'مراجعة' },
  { id: 4, type: 'appointment', title: 'Appointment Starting', titleAr: 'موعد على وشك البدء', message: 'Sarah Johnson - Cardiology consultation with Dr. Emily Carter in Room 101.', messageAr: 'سارة جونسون - استشارة قلبية مع د. إيميلي كارتر في غرفة 101.', time: '30 min ago', date: '2025-01-15', group: 'today', read: true, action: 'Go to Room', actionAr: 'الذهاب للغرفة' },
  { id: 5, type: 'billing', title: 'Payment Received', titleAr: 'تم استلام دفعة', message: 'Payment of $750 received from Sarah Johnson via BlueCross Premium insurance.', messageAr: 'تم استلام دفعة $750 من سارة جونسون عبر تأمين BlueCross Premium.', time: '45 min ago', date: '2025-01-15', group: 'today', read: true },
  { id: 6, type: 'prescription', title: 'New Prescription', titleAr: 'وصفة طبية جديدة', message: 'Prescription RX003 created for James Wilson by Dr. Emily Carter.', messageAr: 'تم إنشاء وصفة RX003 لجيمس ويلسون بواسطة د. إيميلي كارتر.', time: '1 hr ago', date: '2025-01-15', group: 'today', read: true, action: 'View', actionAr: 'عرض' },
  { id: 7, type: 'room', title: 'Room Ready', titleAr: 'الغرفة جاهزة', message: 'OR-1 has been cleaned and is now ready for the next surgery.', messageAr: 'تم تنظيف غرفة العمليات OR-1 وهي الآن جاهزة للعملية القادمة.', time: '1.5 hr ago', date: '2025-01-15', group: 'today', read: true },

  // Yesterday
  { id: 8, type: 'appointment', title: 'Appointment Cancelled', titleAr: 'تم إلغاء موعد', message: 'Olivia Brown cancelled Dermatology consultation with Dr. Omar Abdel Nasser.', messageAr: 'ألغت أوليفيا براون استشارة الجلدية مع د. عمر عبد الناصر.', time: 'Yesterday, 10:15', date: '2025-01-14', group: 'yesterday', read: true },
  { id: 9, type: 'appointment', title: 'No Show', titleAr: 'لم يحضر', message: 'Ahmed Al-Rashid missed Orthopedic follow-up appointment.', messageAr: 'أحمد الراشid لم يحضر موعد المتابعة العظمية.', time: 'Yesterday, 11:30', date: '2025-01-14', group: 'yesterday', read: true, action: 'Reschedule', actionAr: 'إعادة جدولة' },
  { id: 10, type: 'billing', title: 'Overdue Invoice', titleAr: 'فاتورة متأخرة', message: 'Invoice INV005 for Maria Garcia ($350) is now 5 days overdue.', messageAr: 'فاتورة INV005 لماريا غارسيا ($350) متأخرة الآن 5 أيام.', time: 'Yesterday, 14:00', date: '2025-01-14', group: 'yesterday', read: true, action: 'Send Reminder', actionAr: 'إرسال تذكير' },
  { id: 11, type: 'lab', title: 'Lab Order', titleAr: 'طلب مختبر', message: 'Thyroid Panel ordered for Fatima Hassan by Dr. Omar Abdel Nasser.', messageAr: 'تم طلب لوحة الغدة الدرقية لفاتمة حسن بواسطة د. عمر عبد الناصر.', time: 'Yesterday, 15:30', date: '2025-01-14', group: 'yesterday', read: true },
  { id: 12, type: 'system', title: 'System Update', titleAr: 'تحديث النظام', message: 'MedERP v2.4.1 successfully deployed. New features: AI Assistant, improved reporting.', messageAr: 'تم نشر MedERP v2.4.1 بنجاح. ميزات جديدة: مساعد الذكاء الاصطناعي، تقارير محسنة.', time: 'Yesterday, 22:00', date: '2025-01-14', group: 'yesterday', read: true },

  // Earlier
  { id: 13, type: 'billing', title: 'Insurance Claim Approved', titleAr: 'تمت الموافقة على مطالبة التأمين', message: 'BlueCross approved claim #BC-2025-0142 for $2,500 (Ahmed Al-Rashid).', messageAr: 'وافقت BlueCross على المطالبة #BC-2025-0142 بمبلغ $2,500 (أحمد الراشد).', time: 'Jan 12, 09:30', date: '2025-01-12', group: 'earlier', read: true },
  { id: 14, type: 'info', title: 'Monthly Report Ready', titleAr: 'التقرير الشهري جاهز', message: 'December 2024 financial and operational report is ready for review.', messageAr: 'التقرير المالي والتشغيلي لديسمبر 2024 جاهز للمراجعة.', time: 'Jan 10, 08:00', date: '2025-01-10', group: 'earlier', read: true, action: 'View Report', actionAr: 'عرض التقرير' },
  { id: 15, type: 'system', title: 'Backup Complete', titleAr: 'تم النسخ الاحتياطي', message: 'Weekly backup completed successfully. Next scheduled: Jan 17, 2025.', messageAr: 'اكتمل النسخ الاحتياطي الأسبوعي بنجاح. التالي المجدول: 17 يناير 2025.', time: 'Jan 8, 03:00', date: '2025-01-08', group: 'earlier', read: true },
]

function getTypeIcon(type: string) {
  const map: Record<string, { icon: typeof Bell; color: string; bg: string }> = {
    appointment: { icon: CalendarDays, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
    lab: { icon: TestTubes, color: 'text-cyan-600', bg: 'bg-cyan-500/10' },
    billing: { icon: CreditCard, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
    system: { icon: Settings, color: 'text-gray-600', bg: 'bg-gray-500/10' },
    critical: { icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-500/10' },
    prescription: { icon: Pill, color: 'text-violet-600', bg: 'bg-violet-500/10' },
    room: { icon: BedDouble, color: 'text-amber-600', bg: 'bg-amber-500/10' },
    info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-500/10' },
  }
  return map[type] || { icon: Bell, color: 'text-gray-600', bg: 'bg-gray-500/10' }
}

export function NotificationsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [notificationsState, setNotificationsState] = useState(notifications)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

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
  const filteredNotifications = filter === 'unread'
    ? notificationsState.filter(n => !n.read)
    : notificationsState

  const todayNotifs = filteredNotifications.filter(n => n.group === 'today')
  const yesterdayNotifs = filteredNotifications.filter(n => n.group === 'yesterday')
  const earlierNotifs = filteredNotifications.filter(n => n.group === 'earlier')

  const renderGroup = (title: string, items: Notification[]) => {
    if (items.length === 0) return null
    return (
      <div>
        <div className="flex items-center justify-between px-4 py-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
          <Badge variant="secondary" className="text-[10px]">{items.length}</Badge>
        </div>
        <div className="divide-y">
          {items.map((notif) => {
            const typeInfo = getTypeIcon(notif.type)
            const Icon = typeInfo.icon
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-start gap-3 px-4 py-3 hover:bg-muted/30 transition-colors ${!notif.read ? 'bg-[#038387]/[0.03]' : ''}`}
              >
                <div className={`w-11 h-11 rounded-xl ${typeInfo.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className={`w-4 h-4 ${typeInfo.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm ${!notif.read ? 'font-semibold' : 'font-medium'}`}>
                      {isAr ? notif.titleAr : notif.title}
                    </p>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#038387] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {isAr ? notif.messageAr : notif.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {notif.time}
                    </span>
                    {notif.action && (
                      <Button variant="ghost" size="sm" className="h-5 text-[10px] px-2 text-[#038387] hover:text-[#038387]/80 hover:bg-[#038387]/10">
                        {isAr ? notif.actionAr : notif.action}
                        <ChevronRight className="w-3 h-3 ms-0.5" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!notif.read && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => markAsRead(notif.id)}>
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteNotification(notif.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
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
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCircle2 className="w-4 h-4 me-2" />
              {isAr ? 'تحديد الكل كمقروء' : 'Mark All Read'}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setFilter(filter === 'all' ? 'unread' : 'all')}>
            {filter === 'all'
              ? (isAr ? `${unreadCount} غير مقروء` : `${unreadCount} unread`)
              : (isAr ? 'عرض الكل' : 'Show All')
            }
          </Button>
        </div>
      </div>

      {/* Notification Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: isAr ? 'الإجمالي' : 'Total', value: notificationsState.length, icon: Bell, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
          { label: isAr ? 'غير مقروء' : 'Unread', value: unreadCount, icon: BellOff, color: 'text-amber-600', bg: 'bg-amber-500/10' },
          { label: isAr ? 'حرج' : 'Critical', value: notificationsState.filter(n => n.type === 'critical').length, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-500/10' },
          { label: isAr ? 'اليوم' : 'Today', value: todayNotifs.length, icon: CalendarDays, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="medical-card">
              <CardContent className="p-3">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-lg font-bold">{stat.value}</p>
                    <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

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
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <BellOff className="w-12 h-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  {filter === 'unread' ? (isAr ? 'لا إشعارات غير مقروءة' : 'No unread notifications') : (isAr ? 'لا توجد إشعارات' : 'No notifications')}
                </p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
