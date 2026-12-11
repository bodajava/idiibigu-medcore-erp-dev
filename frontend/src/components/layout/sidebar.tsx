'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore, type PageKey } from '@/store/app-store'
import { useHomeDashboard } from '@/hooks/use-dashboard-api'
import type { HomeDashboard } from '@/lib/contracts/dashboard'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  LayoutDashboard, Users, CalendarDays, Stethoscope, FileText,
  FlaskConical, Pill, Receipt, BedDouble, HeartPulse, UserCog, ShieldCheck,
  Megaphone, Calculator, BarChart3, Brain, Settings, Bell, Video,
  ChevronLeft, ChevronRight, Activity, Building2, X, Warehouse
} from 'lucide-react'

interface NavItem {
  id: PageKey
  icon: React.ComponentType<{ className?: string }>
  /** Live count shown next to the item, read from the home dashboard aggregate. */
  badge?: (dashboard: HomeDashboard) => number
  group: string
}

const navItems: NavItem[] = [
  { id: 'dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'patients', icon: Users, badge: (d) => d.kpis.today_patients, group: 'clinical' },
  { id: 'appointments', icon: CalendarDays, badge: (d) => d.kpis.today_appointments, group: 'clinical' },
  { id: 'doctors', icon: Stethoscope, group: 'clinical' },
  { id: 'prescriptions', icon: FileText, group: 'clinical' },
  { id: 'telemedicine', icon: Video, group: 'clinical' },
  { id: 'laboratory', icon: FlaskConical, badge: (d) => d.quick_stats.pending_lab_orders, group: 'diagnostics' },
  { id: 'pharmacy', icon: Pill, badge: (d) => d.pending_tasks.pending_prescriptions, group: 'diagnostics' },
  { id: 'procurement', icon: Warehouse, group: 'operations' },
  { id: 'billing', icon: Receipt, badge: (d) => d.quick_stats.open_invoices, group: 'finance' },
  { id: 'insurance', icon: ShieldCheck, badge: (d) => d.kpis.insurance_claims, group: 'finance' },
  { id: 'rooms', icon: BedDouble, group: 'operations' },
  { id: 'nursing', icon: HeartPulse, group: 'operations' },
  { id: 'hr', icon: UserCog, group: 'admin' },
  { id: 'crm', icon: Megaphone, group: 'admin' },
  { id: 'accounting', icon: Calculator, group: 'finance' },
  { id: 'reports', icon: BarChart3, group: 'admin' },
  { id: 'ai-assistant', icon: Brain, group: 'tools' },
  { id: 'notifications', icon: Bell, group: 'tools' },
  { id: 'settings', icon: Settings, group: 'tools' },
]

const groups: { key: 'overview' | 'clinical' | 'diagnostics' | 'finance' | 'operations' | 'admin' | 'tools' }[] = [
  { key: 'overview' },
  { key: 'clinical' },
  { key: 'diagnostics' },
  { key: 'finance' },
  { key: 'operations' },
  { key: 'admin' },
  { key: 'tools' },
]

export function AppSidebar() {
  const { currentPage, setCurrentPage, sidebarOpen, toggleSidebar, setSidebarOpen, language, activeCompanyName, activeCompanyNameAr } = useAppStore()
  const t = useT()
  const { data: dashboard } = useHomeDashboard()
  const orgName = language === 'ar' ? (activeCompanyNameAr ?? activeCompanyName) : activeCompanyName
  const badgeFor = (item: NavItem): number => (item.badge && dashboard ? item.badge(dashboard) : 0)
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

      {/* Sidebar — off-canvas drawer on mobile, collapsible rail on desktop */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 272 : 72 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className={cn(
          "fixed top-0 z-40 h-screen flex flex-col border-sidebar-border",
          "bg-sidebar text-sidebar-foreground overflow-hidden start-0",
          "max-lg:transition-transform max-lg:duration-300",
          !sidebarOpen && "max-lg:-translate-x-full rtl:max-lg:translate-x-full",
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
                <span className="font-bold text-sm text-sidebar-primary-foreground truncate">{t('app.name')}</span>
                <span className="text-[10px] text-sidebar-foreground/60 truncate">{t('app.by')}</span>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Mobile close button */}
          {sidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-11 w-11 lg:h-8 lg:w-8 shrink-0 text-sidebar-foreground/60 hover:text-sidebar-foreground"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Organization Badge */}
        {sidebarOpen && orgName && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-3 mt-3 mb-1 px-3 py-2 rounded-lg bg-sidebar-accent/50 flex items-center gap-2 shrink-0"
          >
            <Building2 className="w-3.5 h-3.5 text-sidebar-accent-foreground/70 shrink-0" />
            <span className="text-xs text-sidebar-accent-foreground/70 truncate">{orgName}</span>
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
                          {t(`nav.group.${group.key}`)}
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
                        const label = t(`nav.${item.id}`)
                        const button = (
                          <Button
                            key={item.id}
                            onClick={() => handleNavClick(item.id)}
                            variant="ghost"
                            className={cn(
                              "w-full h-11 lg:h-10 flex items-center gap-3 text-sm font-medium transition-all duration-200",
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
                                  {label}
                                </motion.span>
                              )}
                            </AnimatePresence>
                            {sidebarOpen && badgeFor(item) > 0 && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className={cn(
                                  "ms-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center",
                                  isActive
                                    ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                                    : "bg-[#038387]/20 text-[#038387] dark:bg-[#038387]/30 dark:text-[#14b8a6]"
                                )}
                              >
                                {badgeFor(item)}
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
                                <p>{label}</p>
                                {badgeFor(item) > 0 ? <p className="text-xs opacity-70">{t('nav.newItems', { count: badgeFor(item) })}</p> : null}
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



        {/* Toggle Button */}
        <div className="border-t border-sidebar-border p-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="w-full h-11 lg:h-9 flex items-center justify-center gap-2 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {sidebarOpen ? (
              <>
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                <span className="text-xs">{t('nav.collapse')}</span>
              </>
            ) : (
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            )}
          </Button>
        </div>
      </motion.aside>
    </>
  )
}
