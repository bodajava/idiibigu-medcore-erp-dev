'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore, type PageKey } from '@/store/app-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  LayoutDashboard, Users, CalendarDays, Stethoscope, FileText,
  FlaskConical, Pill, Receipt, BedDouble, HeartPulse, UserCog, ShieldCheck,
  Megaphone, Calculator, BarChart3, Brain, Settings, Bell, Video,
  ChevronLeft, ChevronRight, Activity, Building2, X
} from 'lucide-react'

interface NavItem {
  id: PageKey
  label: string
  labelAr?: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
  group: string
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', labelAr: 'لوحة التحكم', icon: LayoutDashboard, group: 'main' },
  { id: 'patients', label: 'Patients', labelAr: 'المرضى', icon: Users, badge: 47, group: 'clinical' },
  { id: 'appointments', label: 'Appointments', labelAr: 'المواعيد', icon: CalendarDays, badge: 8, group: 'clinical' },
  { id: 'doctors', label: 'Doctors', labelAr: 'الأطباء', icon: Stethoscope, group: 'clinical' },
  { id: 'prescriptions', label: 'Prescriptions', labelAr: 'الوصفات', icon: FileText, group: 'clinical' },
  { id: 'telemedicine', label: 'Telemedicine', labelAr: 'الطب عن بعد', icon: Video, group: 'clinical' },
  { id: 'laboratory', label: 'Laboratory', labelAr: 'المعمل', icon: FlaskConical, badge: 3, group: 'diagnostics' },
  { id: 'pharmacy', label: 'Pharmacy', labelAr: 'الصيدلية', icon: Pill, badge: 2, group: 'diagnostics' },
  { id: 'billing', label: 'Billing', labelAr: 'الفواتير', icon: Receipt, badge: 5, group: 'finance' },
  { id: 'insurance', label: 'Insurance', labelAr: 'التأمين', icon: ShieldCheck, badge: 3, group: 'finance' },
  { id: 'rooms', label: 'Room Mgmt', labelAr: 'الغرف', icon: BedDouble, group: 'operations' },
  { id: 'nursing', label: 'Nursing', labelAr: 'التمريض', icon: HeartPulse, group: 'operations' },
  { id: 'hr', label: 'HR', labelAr: 'الموارد البشرية', icon: UserCog, group: 'admin' },
  { id: 'crm', label: 'CRM', labelAr: 'إدارة العملاء', icon: Megaphone, group: 'admin' },
  { id: 'accounting', label: 'Accounting', labelAr: 'المحاسبة', icon: Calculator, group: 'finance' },
  { id: 'reports', label: 'Reports', labelAr: 'التقارير', icon: BarChart3, group: 'admin' },
  { id: 'ai-assistant', label: 'AI Assistant', labelAr: 'مساعد الذكاء', icon: Brain, group: 'tools' },
  { id: 'notifications', label: 'Notifications', labelAr: 'الإشعارات', icon: Bell, badge: 12, group: 'tools' },
  { id: 'settings', label: 'Settings', labelAr: 'الإعدادات', icon: Settings, group: 'tools' },
]

const groups: { key: string; label: string; labelAr: string }[] = [
  { key: 'main', label: 'Overview', labelAr: 'نظرة عامة' },
  { key: 'clinical', label: 'Clinical', labelAr: 'العيادات' },
  { key: 'diagnostics', label: 'Diagnostics', labelAr: 'التشخيص' },
  { key: 'finance', label: 'Finance', labelAr: 'المالية' },
  { key: 'operations', label: 'Operations', labelAr: 'العمليات' },
  { key: 'admin', label: 'Administration', labelAr: 'الإدارة' },
  { key: 'tools', label: 'Tools', labelAr: 'الأدوات' },
]

export function AppSidebar() {
  const { currentPage, setCurrentPage, sidebarOpen, toggleSidebar, setSidebarOpen, language } = useAppStore()
  const isRTL = language === 'ar'
  const scrollRef = useRef<HTMLElement>(null)
  const [showScrollTop, setShowScrollTop] = useState(false)

  // Close sidebar by default on mobile viewports
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }, [setSidebarOpen])

  // Track scroll position to show "back to top" button
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const handleScroll = () => {
      setShowScrollTop(el.scrollTop > 200)
    }
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [sidebarOpen])

  const handleNavClick = (page: PageKey) => {
    setCurrentPage(page)
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      {/* Mobile backdrop overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 272 : 72 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className={cn(
          "fixed top-0 z-40 h-screen flex flex-col border-sidebar-border",
          "bg-sidebar text-sidebar-foreground overflow-hidden",
          isRTL ? "right-0" : "left-0",
          "sidebar-scroll-container"
        )}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-4 h-16 shrink-0 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-lg bg-[#038387] flex items-center justify-center shrink-0 shadow-md shadow-[#038387]/30">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col min-w-0 flex-1"
              >
                <span className="font-bold text-sm text-sidebar-primary-foreground truncate">MedCore ERP</span>
                <span className="text-[10px] text-sidebar-foreground/60 truncate">by idiibi</span>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Mobile close button */}
          {sidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-8 w-8 shrink-0 text-sidebar-foreground/60 hover:text-sidebar-foreground"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Organization Badge */}
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-3 mt-3 mb-1 px-3 py-2 rounded-lg bg-sidebar-accent/50 flex items-center gap-2 shrink-0"
          >
            <Building2 className="w-3.5 h-3.5 text-sidebar-accent-foreground/70 shrink-0" />
            <span className="text-xs text-sidebar-accent-foreground/70 truncate">MedCore General Hospital</span>
          </motion.div>
        )}

        {/* Navigation - Native scrollable area for reliable scrolling */}
        <nav
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden py-2 sidebar-scroll"
        >
          <TooltipProvider delayDuration={0}>
            <div className="px-3 space-y-1">
              {groups.map((group, gi) => {
                const groupItems = navItems.filter(n => n.group === group.key)
                if (groupItems.length === 0) return null
                return (
                  <div key={group.key}>
                    {sidebarOpen && (
                      <div className={cn(
                        "px-3 pt-4 pb-1.5",
                        gi > 0 && "mt-2"
                      )}>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
                          {language === 'ar' ? group.labelAr : group.label}
                        </span>
                      </div>
                    )}
                    {!sidebarOpen && gi > 0 && (
                      <Separator className="my-2 bg-sidebar-border/50" />
                    )}
                    <div className="space-y-0.5">
                      {groupItems.map((item) => {
                        const isActive = currentPage === item.id
                        const Icon = item.icon
                        const button = (
                          <Button
                            key={item.id}
                            onClick={() => handleNavClick(item.id)}
                            variant="ghost"
                            className={cn(
                              "w-full h-10 flex items-center gap-3 text-sm font-medium transition-all duration-200",
                              "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                              isActive
                                ? "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90 hover:text-sidebar-primary-foreground shadow-md shadow-[#038387]/20"
                                : "text-sidebar-foreground/80",
                              !sidebarOpen && "justify-center px-0"
                            )}
                          >
                            <Icon className={cn(
                              "w-[18px] h-[18px] shrink-0",
                              isActive ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/60"
                            )} />
                            <AnimatePresence>
                              {sidebarOpen && (
                                <motion.span
                                  initial={{ opacity: 0, width: 0 }}
                                  animate={{ opacity: 1, width: 'auto' }}
                                  exit={{ opacity: 0, width: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="truncate"
                                >
                                  {language === 'ar' ? (item.labelAr || item.label) : item.label}
                                </motion.span>
                              )}
                            </AnimatePresence>
                            {sidebarOpen && item.badge && item.badge > 0 && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className={cn(
                                  "ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center",
                                  isActive
                                    ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                                    : "bg-[#038387]/20 text-[#038387] dark:bg-[#038387]/30 dark:text-[#14b8a6]"
                                )}
                              >
                                {item.badge}
                              </motion.span>
                            )}
                          </Button>
                        )
                        if (!sidebarOpen) {
                          return (
                            <Tooltip key={item.id}>
                              <TooltipTrigger asChild>
                                {button}
                              </TooltipTrigger>
                              <TooltipContent side={isRTL ? "left" : "right"} sideOffset={8}>
                                <p>{language === 'ar' ? (item.labelAr || item.label) : item.label}</p>
                                {item.badge ? <p className="text-xs opacity-70">{item.badge} new</p> : null}
                              </TooltipContent>
                            </Tooltip>
                          )
                        }
                        return <div key={item.id}>{button}</div>
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </TooltipProvider>
        </nav>

        {/* Scroll to top button (appears on scroll) */}
        <AnimatePresence>
          {showScrollTop && sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10"
            >
              <Button
                variant="secondary"
                size="icon"
                onClick={scrollToTop}
                className="h-8 w-8 rounded-full shadow-lg border border-sidebar-border bg-sidebar-accent hover:bg-sidebar-accent/80"
              >
                <ChevronLeft className="w-4 h-4 rotate-90" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Button */}
        <div className="border-t border-sidebar-border p-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="w-full h-9 flex items-center justify-center gap-2 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {sidebarOpen ? (
              <>
                <ChevronLeft className={cn("w-4 h-4", isRTL && "rotate-180")} />
                <span className="text-xs">Collapse</span>
              </>
            ) : (
              <ChevronRight className={cn("w-4 h-4", isRTL && "rotate-180")} />
            )}
          </Button>
        </div>
      </motion.aside>
    </>
  )
}
