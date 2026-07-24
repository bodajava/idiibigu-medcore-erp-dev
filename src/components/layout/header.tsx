'use client'

import { useAppStore } from '@/store/app-store'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Bell, Search, Sun, Moon, Languages, User, LogOut, Settings, HelpCircle, Activity, Command, Menu, Wifi, WifiOff } from 'lucide-react'
import { mockEmployees } from '@/lib/mock-data'
import { useNotifications } from '@/hooks/use-notifications'

export function AppHeader() {
  const { language, setLanguage, setCurrentPage, openCommandPalette, toggleSidebar } = useAppStore()
  const { theme, setTheme } = useTheme()
  const currentUser = mockEmployees[1] // Dr. Emily Carter as logged in user

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en')
  }

  const { unreadCount, connected } = useNotifications()

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/50 header-glass shadow-[0_1px_3px_-1px_oklch(0_0_0/0.06)] dark:shadow-[0_1px_3px_-1px_oklch(0_0_0/0.2)]">
      <div className="flex items-center justify-between h-full px-4 md:px-6 gap-3">
        {/* Left side - Search */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Mobile hamburger toggle */}
          <Button variant="ghost" size="icon" className="h-9 w-9 md:hidden shrink-0" onClick={toggleSidebar}>
            <Menu className="w-5 h-5" />
          </Button>
          {/* Brand hint (desktop) */}
          <div className="hidden md:flex items-center gap-2 text-muted-foreground shrink-0">
            <Activity className="w-4 h-4 text-[#038387]" />
            <span className="text-xs font-medium">MedCore</span>
          </div>
          <div className="relative w-full max-w-md lg:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              readOnly
              onClick={openCommandPalette}
              placeholder={language === 'ar' ? 'بحث عن مرضى، أطباء، مواعيد...' : 'Search patients, doctors, appointments...'}
              className="pl-10 h-9 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30 text-sm cursor-pointer hover:bg-muted/70 transition-all duration-200 input-glow"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 lg:flex text-muted-foreground">
              <Command className="w-3 h-3" />K
            </kbd>
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-1 md:gap-2 shrink-0">
          {/* Language Toggle */}
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggleLanguage} title={language === 'ar' ? 'English' : 'العربية'}>
            <Languages className="w-4 h-4" />
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 notification-dot relative"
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
          <div className="hidden sm:flex items-center gap-1 text-[10px] text-muted-foreground" title={connected ? 'Live connected' : 'Offline'}>
            {connected ? (
              <Wifi className="w-3 h-3 text-emerald-500" />
            ) : (
              <WifiOff className="w-3 h-3 text-muted-foreground/40" />
            )}
          </div>

          {/* Help */}
          <Button variant="ghost" size="icon" className="h-9 w-9 hidden sm:flex">
            <HelpCircle className="w-4 h-4" />
          </Button>

          <div className="w-px h-6 bg-border mx-0.5" />

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-9 px-2 gap-2">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="bg-[#038387] text-white text-xs font-bold">
                    {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-xs font-medium leading-none">{currentUser.name}</span>
                  <span className="text-[10px] text-muted-foreground">{currentUser.role}</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{currentUser.name}</span>
                  <span className="text-xs text-muted-foreground">{currentUser.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setCurrentPage('settings')}>
                <User className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'الملف الشخصي' : 'Profile'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentPage('settings')}>
                <Settings className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'الإعدادات' : 'Settings'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
