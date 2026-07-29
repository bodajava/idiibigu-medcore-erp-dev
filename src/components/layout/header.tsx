'use client'

import * as React from 'react'
import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '@/store/app-store'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@/components/ui/tooltip'
import { Bell, Search, Sun, Moon, Languages, User, LogOut, Settings, HelpCircle, Activity, Command, Menu } from 'lucide-react'
import { useNotifications } from '@/hooks/use-notifications'

function subscribeClock(callback: () => void) {
  const timer = setInterval(callback, 1000)
  return () => clearInterval(timer)
}

function getClockSnapshot() {
  return Math.floor(Date.now() / 1000)
}

function getServerClockSnapshot() {
  return 0
}

function LiveClock({ language }: { language: string }) {
  const tick = React.useSyncExternalStore(subscribeClock, getClockSnapshot, getServerClockSnapshot)
  const isHydrated = tick !== 0
  const time = isHydrated ? new Date(tick * 1000) : new Date(0)
  const colonVisible = tick % 2 === 0

  const timeStr = isHydrated
    ? time.toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
    : '--:--:--'

  const dateStr = isHydrated
    ? time.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : ''

  const parts = timeStr.match(/^(\d{2})(:)(\d{2})(:)(\d{2})$/)

  return (
    <div className="hidden md:flex flex-col items-center justify-center px-3 py-1 rounded-lg bg-muted/40 backdrop-blur-sm border border-border/30 select-none min-w-[90px]">
      <div className="flex items-center gap-0 font-mono text-sm font-semibold tabular-nums text-foreground/90">
        {parts ? (
          <>
            <span>{parts[1]}</span>
            <span
              className="transition-opacity duration-300 ease-in-out"
              style={{ opacity: colonVisible ? 1 : 0.3 }}
            >
              {parts[2]}
            </span>
            <span>{parts[3]}</span>
            <span
              className="transition-opacity duration-300 ease-in-out"
              style={{ opacity: colonVisible ? 1 : 0.3 }}
            >
              {parts[4]}
            </span>
            <span>{parts[5]}</span>
          </>
        ) : (
          <span>{timeStr}</span>
        )}
      </div>
      <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
        {dateStr}
      </span>
    </div>
  )
}

export function AppHeader() {
  const { language, setLanguage, setCurrentPage, openCommandPalette, toggleSidebar, currentUser, logout } = useAppStore()
  const { theme, setTheme } = useTheme()

  const userName = currentUser?.name || (language === 'ar' ? 'مستخدم' : 'User')
  const userRole = currentUser?.role || 'staff'
  const userEmail = currentUser?.email || ''

  const handleToggleLanguage = useCallback(() => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
  }, [language, setLanguage])

  const handleLogout = useCallback(() => {
    logout()
  }, [logout])

  const { unreadCount, connected } = useNotifications()

  const headerBtnClass = "h-9 w-9 transition-all duration-200 ease-out hover:scale-110 hover:text-[#038387] dark:hover:text-[#038387] active:scale-95"

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/50 header-glass shadow-[0_1px_3px_-1px_oklch(0_0_0/0.06)] dark:shadow-[0_1px_3px_-1px_oklch(0_0_0/0.2)]">
      <div className="flex items-center justify-between h-full px-4 md:px-6 gap-3">
        {/* Left side - Search */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Mobile hamburger toggle */}
          <Button variant="ghost" size="icon" className={`${headerBtnClass} md:hidden shrink-0`} onClick={toggleSidebar}>
            <Menu className="w-5 h-5" />
          </Button>
          {/* Brand hint (desktop) */}
          <div className="hidden md:flex items-center gap-2 text-muted-foreground shrink-0">
            <Activity className="w-4 h-4 text-[#038387]" />
            <span className="text-xs font-medium">MedCore</span>
          </div>
          <TooltipProvider delayDuration={400}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative w-full max-w-md lg:max-w-sm">
                  <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none", language === 'ar' ? "right-3" : "left-3")} />
                  <Input
                    readOnly
                    onClick={openCommandPalette}
                    placeholder={language === 'ar' ? '\u0628\u062d\u062b \u0639\u0646 \u0645\u0631\u0636\u0649\u060c \u0623\u0637\u0628\u0627\u0621\u060c \u0645\u0648\u0627\u0639\u064a\u062f...' : 'Search patients, doctors, appointments...'}
                    className={cn("h-9 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-[#038387]/40 focus-visible:border-[#038387]/30 text-sm cursor-pointer hover:bg-muted/70 transition-all duration-200 input-glow search-focus-glow", language === 'ar' ? "pr-10 pl-16" : "pl-10 pr-16")}
                  />
                  <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 lg:flex text-muted-foreground">
                    <Command className="w-3 h-3" />K
                  </kbd>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <kbd className="px-1.5 py-0.5 rounded border bg-muted/80 font-mono text-[10px]">Ctrl+K</kbd>
                {' '}{language === 'ar' ? '\u0644\u0641\u062a\u062d \u0644\u0648\u062d\u0629 \u0627\u0644\u0623\u0648\u0627\u0645\u0631' : 'to open command palette'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Center - Live Clock */}
        <LiveClock language={language} />

        {/* Right side - Actions */}
        <div className="flex items-center gap-1 md:gap-2 shrink-0">
          {/* Language Toggle */}
          <Button variant="ghost" size="icon" className={headerBtnClass} onClick={handleToggleLanguage} title={language === 'ar' ? 'English' : '\u0627\u0644\u0639\u0631\u0628\u064a\u0629'}>
            <Languages className="w-4 h-4" />
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className={headerBtnClass}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <Sun className="w-4 h-4 rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className={`${headerBtnClass} ${unreadCount > 0 ? 'notification-bell-glow relative' : 'relative'}`}
            onClick={() => setCurrentPage('notifications')}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center animate-badge-pop">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Button>

          {/* Connection Status */}
          <TooltipProvider delayDuration={400}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted-foreground cursor-default select-none">
                  <span className="relative flex h-2 w-2">
                    {connected && (
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                    )}
                    <span className={`relative inline-flex h-2 w-2 rounded-full transition-colors duration-500 ${connected ? 'bg-emerald-500' : 'bg-muted-foreground/30'}`} />
                  </span>
                  <span className="transition-opacity duration-300">
                    {connected
                      ? (language === 'ar' ? '\u0645\u062a\u0635\u0644' : 'Connected')
                      : (language === 'ar' ? '\u063a\u064a\u0631 \u0645\u062a\u0635\u0644' : 'Offline')
                    }
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                {connected
                  ? (language === 'ar' ? '\u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u062e\u0627\u062f\u0645 \u0646\u0634\u0637' : 'Server connection is live')
                  : (language === 'ar' ? '\u0644\u0627 \u064a\u0648\u062c\u062f \u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u062e\u0627\u062f\u0645' : 'Server connection lost')
                }
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Help */}
          <Button variant="ghost" size="icon" className={`${headerBtnClass} hidden sm:flex`}>
            <HelpCircle className="w-4 h-4" />
          </Button>

          <div className="w-px h-6 bg-border mx-0.5" />

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-9 px-2 gap-2 transition-all duration-200 hover:bg-muted/60">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="bg-[#038387] text-white text-xs font-bold">
                    {userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-xs font-medium leading-none">{userName}</span>
                  <span className="text-[10px] text-muted-foreground capitalize">{userRole}</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{userName}</span>
                  <span className="text-xs text-muted-foreground">{userEmail}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setCurrentPage('settings')}>
                <User className="w-4 h-4 mr-2" />
                {language === 'ar' ? '\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062e\u0635\u064a' : 'Profile'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentPage('settings')}>
                <Settings className="w-4 h-4 mr-2" />
                {language === 'ar' ? '\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a' : 'Settings'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                {language === 'ar' ? '\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c' : 'Sign Out'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Scoped animations */}
      <style jsx>{`
        .notification-bell-glow {
          animation: bell-breathe 2.5s ease-in-out infinite;
        }
        @keyframes bell-breathe {
          0%, 100% {
            filter: drop-shadow(0 0 0px oklch(0.577 0.245 27.325 / 0));
          }
          50% {
            filter: drop-shadow(0 0 6px oklch(0.577 0.245 27.325 / 0.6));
          }
        }
        .search-focus-glow:focus {
          box-shadow: 0 0 0 3px oklch(0.495 0.09 195 / 0.12), 0 0 12px oklch(0.495 0.09 195 / 0.08);
          border-color: oklch(0.495 0.09 195 / 0.4);
        }
      `}</style>
    </header>
  )
}
