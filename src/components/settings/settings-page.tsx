'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Settings, Building2, Palette, Bell, Shield, Plug, Info,
  Globe, Mail, Phone, Clock, Save, Check, AlertCircle,
  Key, Lock, Monitor, Server, HardDrive, RefreshCw, ExternalLink,
  Sun, Moon, MonitorDot, Volume2, VolumeX, Eye, EyeOff,
  ShieldCheck, Timer, KeyRound, Copy, Webhook, Activity,
  Heart, Cpu, Database, Wifi, ChevronRight, SlidersHorizontal,
  LayoutDashboard, PaletteIcon
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useCallback } from 'react'
import { toast } from 'sonner'

/* ─── Reusable Sub-Components ─── */

function ToggleRow({ label, description, checked, onCheckedChange, icon: Icon }: {
  label: string
  description: string
  checked: boolean
  onCheckedChange: (v: boolean) => void
  icon?: typeof Settings
}) {
  return (
    <div className="flex items-center justify-between py-3.5 group hover:bg-muted/20 -mx-2 px-2 rounded-lg transition-colors">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0 mt-0.5">
            <Icon className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
}

function SectionCard({ title, description, icon: Icon, children }: {
  title: string
  description: string
  icon: typeof Settings
  children: React.ReactNode
}) {
  return (
    <Card className="medical-card">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
            <Icon className="w-4 h-4 text-[#038387]" />
          </div>
          <div>
            <CardTitle className="text-sm font-semibold">{title}</CardTitle>
            {description && <CardDescription className="text-[10px] mt-0.5">{description}</CardDescription>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-0 divide-y divide-border/50">
        {children}
      </CardContent>
    </Card>
  )
}

function SelectRow({ label, icon: Icon, value, onValueChange, options }: {
  label: string
  icon?: typeof Settings
  value: string
  onValueChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div className="flex items-center justify-between py-3.5 group hover:bg-muted/20 -mx-2 px-2 rounded-lg transition-colors">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
        <Label className="text-sm font-medium">{label}</Label>
      </div>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="w-48 h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} className="text-xs">
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

/* ─── Main Settings Page ─── */

export function SettingsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [hasChanges, setHasChanges] = useState(false)
  const [saving, setSaving] = useState(false)

  // General
  const [orgName, setOrgName] = useState('MedCore General Hospital')
  const [orgEmail, setOrgEmail] = useState('info@medcore-hospital.com')
  const [orgPhone, setOrgPhone] = useState('+1-555-0100')
  const [languagePref, setLanguagePref] = useState('en')
  const [timezone, setTimezone] = useState('UTC+3')
  const [dateFormat, setDateFormat] = useState('YYYY-MM-DD')
  const [currency, setCurrency] = useState('USD')

  // Appearance
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light')
  const [accentColor, setAccentColor] = useState('#038387')
  const [sidebarPosition, setSidebarPosition] = useState<'left' | 'right'>('left')
  const [compactMode, setCompactMode] = useState(false)
  const [animationsEnabled, setAnimationsEnabled] = useState(true)

  // Notifications
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [smsAlerts, setSmsAlerts] = useState(false)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [notificationSounds, setNotificationSounds] = useState(true)
  const [appointmentReminders, setAppointmentReminders] = useState(true)
  const [labResultAlerts, setLabResultAlerts] = useState(true)
  const [billingAlerts, setBillingAlerts] = useState(true)
  const [systemAlerts, setSystemAlerts] = useState(true)

  // Security
  const [twoFactorAuth, setTwoFactorAuth] = useState(false)
  const [sessionTimeout, setSessionTimeout] = useState('30')
  const [passwordMinLength, setPasswordMinLength] = useState('8')
  const [requireSpecialChars, setRequireSpecialChars] = useState(true)
  const [requireNumbers, setRequireNumbers] = useState(true)
  const [autoBackup, setAutoBackup] = useState(true)
  const [auditLog, setAuditLog] = useState(true)

  // Integration
  const [apiKeyEnabled, setApiKeyEnabled] = useState(true)
  const [apiKeyValue] = useState('mcr_live_sk_a1b2c3d4e5f6g7h8')
  const [webhookUrl, setWebhookUrl] = useState('https://hooks.medcore.com/v1/events')
  const [hl7Enabled, setHl7Enabled] = useState(false)
  const [fhirEnabled, setFhirEnabled] = useState(true)
  const [fhirServer, setFhirServer] = useState('https://fhir.medcore.com/r4')
  const [labSystemConnected, setLabSystemConnected] = useState(true)
  const [insuranceConnected, setInsuranceConnected] = useState(true)
  const [pharmacyConnected, setPharmacyConnected] = useState(true)

  const markChanged = useCallback(() => setHasChanges(true), [])

  const handleSave = useCallback(() => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setHasChanges(false)
      toast.success(
        isAr ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully',
        {
          description: isAr ? 'تم تحديث جميع التغييرات' : 'All changes have been updated',
        }
      )
    }, 800)
  }, [isAr])

  const handleCopyKey = useCallback(() => {
    navigator.clipboard.writeText(apiKeyValue)
    toast.success(isAr ? 'تم نسخ مفتاح API' : 'API key copied to clipboard')
  }, [isAr, apiKeyValue])

  const tabs = [
    { id: 'general', label: isAr ? 'عام' : 'General', icon: Building2 },
    { id: 'appearance', label: isAr ? 'المظهر' : 'Appearance', icon: Palette },
    { id: 'notifications', label: isAr ? 'الإشعارات' : 'Notifications', icon: Bell },
    { id: 'security', label: isAr ? 'الأمان' : 'Security', icon: Shield },
    { id: 'integration', label: isAr ? 'التكامل' : 'Integration', icon: Plug },
    { id: 'about', label: isAr ? 'حول' : 'About', icon: Info },
  ]

  const themeOptions = [
    { value: 'light', label: isAr ? 'فاتح' : 'Light' },
    { value: 'dark', label: isAr ? 'داكن' : 'Dark' },
    { value: 'system', label: isAr ? 'النظام' : 'System' },
  ]

  const accentColors = [
    { color: '#038387', name: 'Teal' },
    { color: '#0d9488', name: 'Teal Light' },
    { color: '#059669', name: 'Emerald' },
    { color: '#0e7490', name: 'Cyan' },
    { color: '#0891b2', name: 'Cyan Dark' },
    { color: '#d97706', name: 'Amber' },
    { color: '#dc2626', name: 'Rose' },
    { color: '#7c3aed', name: 'Violet' },
  ]

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : MonitorDot

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#038387]/10 flex items-center justify-center shadow-sm">
            <Settings className="w-6 h-6 text-[#038387]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {isAr ? 'إعدادات النظام' : 'System Settings'}
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isAr ? 'تكوين وإدارة إعدادات النظام' : 'Configure and manage system settings'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 text-xs"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {isAr ? 'تغييرات غير محفوظة' : 'Unsaved changes'}
            </motion.div>
          )}
          <Button
            size="sm"
            className="bg-[#038387] hover:bg-[#038387]/90 text-white min-w-[120px]"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4 me-2" />
            )}
            {saving
              ? isAr ? 'جارٍ الحفظ...' : 'Saving...'
              : isAr ? 'حفظ التغييرات' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="text-xs gap-1.5 px-3 py-2 data-[state=active]:bg-[#038387] data-[state=active]:text-white"
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {/* ═══════ General Tab ═══════ */}
        <TabsContent value="general" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard
              title={isAr ? 'معلومات المنظمة' : 'Organization Information'}
              description={isAr ? 'الاسم ومعلومات الاتصال الأساسية' : 'Basic name and contact information'}
              icon={Building2}
            >
              <div className="pt-2 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium flex items-center gap-1.5">
                    <Building2 className="w-3 h-3 text-muted-foreground" />
                    {isAr ? 'اسم المنظمة' : 'Organization Name'}
                  </Label>
                  <Input
                    value={orgName}
                    onChange={(e) => { setOrgName(e.target.value); markChanged() }}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-muted-foreground" />
                    {isAr ? 'البريد الإلكتروني' : 'Email'}
                  </Label>
                  <Input
                    type="email"
                    value={orgEmail}
                    onChange={(e) => { setOrgEmail(e.target.value); markChanged() }}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-muted-foreground" />
                    {isAr ? 'الهاتف' : 'Phone'}
                  </Label>
                  <Input
                    value={orgPhone}
                    onChange={(e) => { setOrgPhone(e.target.value); markChanged() }}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'المنطقة والتنسيق' : 'Locale & Format'}
              description={isAr ? 'إعدادات المنطقة الزمنية والتنسيق' : 'Timezone and format configuration'}
              icon={Globe}
            >
              <div className="pt-1">
                <SelectRow
                  label={isAr ? 'اللغة' : 'Language'}
                  icon={Globe}
                  value={languagePref}
                  onValueChange={(v) => { setLanguagePref(v); markChanged() }}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'ar', label: 'العربية (Arabic)' },
                    { value: 'fr', label: 'Français (French)' },
                  ]}
                />
                <SelectRow
                  label={isAr ? 'المنطقة الزمنية' : 'Timezone'}
                  icon={Clock}
                  value={timezone}
                  onValueChange={(v) => { setTimezone(v); markChanged() }}
                  options={[
                    { value: 'UTC+0', label: 'UTC+0 (London)' },
                    { value: 'UTC+1', label: 'UTC+1 (Paris/Berlin)' },
                    { value: 'UTC+3', label: 'UTC+3 (Riyadh/Moscow)' },
                    { value: 'UTC+4', label: 'UTC+4 (Dubai)' },
                    { value: 'UTC+5.5', label: 'UTC+5:30 (Mumbai)' },
                    { value: 'UTC+8', label: 'UTC+8 (Singapore)' },
                    { value: 'UTC-5', label: 'UTC-5 (New York)' },
                    { value: 'UTC-8', label: 'UTC-8 (Los Angeles)' },
                  ]}
                />
                <SelectRow
                  label={isAr ? 'تنسيق التاريخ' : 'Date Format'}
                  icon={CalendarIcon}
                  value={dateFormat}
                  onValueChange={(v) => { setDateFormat(v); markChanged() }}
                  options={[
                    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2025-01-15)' },
                    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (15/01/2025)' },
                    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (01/15/2025)' },
                    { value: 'DD-MMM-YYYY', label: 'DD-MMM-YYYY (15-Jan-2025)' },
                  ]}
                />
                <SelectRow
                  label={isAr ? 'العملة' : 'Currency'}
                  icon={Globe}
                  value={currency}
                  onValueChange={(v) => { setCurrency(v); markChanged() }}
                  options={[
                    { value: 'USD', label: 'USD ($) - US Dollar' },
                    { value: 'EUR', label: 'EUR (€) - Euro' },
                    { value: 'GBP', label: 'GBP (£) - British Pound' },
                    { value: 'SAR', label: 'SAR (﷼) - Saudi Riyal' },
                    { value: 'AED', label: 'AED (د.إ) - UAE Dirham' },
                  ]}
                />
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        {/* ═══════ Appearance Tab ═══════ */}
        <TabsContent value="appearance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard
              title={isAr ? 'المظهر والسمة' : 'Theme & Display'}
              description={isAr ? 'تخصيص مظهر النظام' : 'Customize system appearance'}
              icon={Monitor}
            >
              <div className="pt-1">
                <SelectRow
                  label={isAr ? 'السمة' : 'Theme'}
                  icon={ThemeIcon}
                  value={theme}
                  onValueChange={(v) => { setTheme(v as 'light' | 'dark' | 'system'); markChanged() }}
                  options={themeOptions}
                />
                <div className="py-3.5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center">
                      <PaletteIcon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <Label className="text-sm font-medium">
                      {isAr ? 'اللون المميز' : 'Accent Color'}
                    </Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-2 flex-wrap">
                      {accentColors.map((ac) => (
                        <motion.button
                          key={ac.color}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setAccentColor(ac.color); markChanged() }}
                          className={`w-8 h-8 rounded-xl border-2 transition-all ${
                            accentColor === ac.color
                              ? 'border-foreground ring-2 ring-foreground/20 scale-110'
                              : 'border-transparent hover:border-border'
                          }`}
                          style={{ backgroundColor: ac.color }}
                          title={ac.name}
                        />
                      ))}
                    </div>
                    <div className="flex-1">
                      <Input
                        value={accentColor}
                        onChange={(e) => { setAccentColor(e.target.value); markChanged() }}
                        className="h-8 text-xs font-mono w-28"
                      />
                    </div>
                  </div>
                </div>
                <ToggleRow
                  label={isAr ? 'الوضع المضغوط' : 'Compact Mode'}
                  description={isAr ? 'تقليل المسافات في الواجهة' : 'Reduce spacing in UI for denser layout'}
                  checked={compactMode}
                  onCheckedChange={(v) => { setCompactMode(v); markChanged() }}
                  icon={SlidersHorizontal}
                />
                <ToggleRow
                  label={isAr ? 'الرسوم المتحركة' : 'Animations'}
                  description={isAr ? 'تفعيل الرسوم المتحركة في الواجهة' : 'Enable UI animations and transitions'}
                  checked={animationsEnabled}
                  onCheckedChange={(v) => { setAnimationsEnabled(v); markChanged() }}
                  icon={RefreshCw}
                />
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'التخطيط' : 'Layout'}
              description={isAr ? 'إعدادات تخطيط الواجهة' : 'Interface layout configuration'}
              icon={LayoutDashboard}
            >
              <div className="pt-1">
                <SelectRow
                  label={isAr ? 'موضع الشريط الجانبي' : 'Sidebar Position'}
                  icon={LayoutDashboard}
                  value={sidebarPosition}
                  onValueChange={(v) => { setSidebarPosition(v as 'left' | 'right'); markChanged() }}
                  options={[
                    { value: 'left', label: isAr ? 'يسار' : 'Left' },
                    { value: 'right', label: isAr ? 'يمين' : 'Right' },
                  ]}
                />
              </div>

              <Separator className="my-3" />

              <div className="pt-1">
                <h4 className="text-xs font-semibold text-muted-foreground mb-3">
                  {isAr ? 'معاينة السمة' : 'Theme Preview'}
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'light', icon: Sun, label: isAr ? 'فاتح' : 'Light' },
                    { id: 'dark', icon: Moon, label: isAr ? 'داكن' : 'Dark' },
                    { id: 'system', icon: MonitorDot, label: isAr ? 'النظام' : 'System' },
                  ].map((t) => {
                    const TIcon = t.icon
                    return (
                      <motion.button
                        key={t.id}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => { setTheme(t.id as 'light' | 'dark' | 'system'); markChanged() }}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                          theme === t.id
                            ? 'border-[#038387] bg-[#038387]/5'
                            : 'border-transparent bg-muted/30 hover:bg-muted/50'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          theme === t.id ? 'bg-[#038387]/10' : 'bg-muted/50'
                        }`}>
                          <TIcon className={`w-5 h-5 ${theme === t.id ? 'text-[#038387]' : 'text-muted-foreground'}`} />
                        </div>
                        <span className={`text-[10px] font-medium ${theme === t.id ? 'text-[#038387]' : 'text-muted-foreground'}`}>
                          {t.label}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        {/* ═══════ Notifications Tab ═══════ */}
        <TabsContent value="notifications" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard
              title={isAr ? 'قنوات الإشعارات' : 'Notification Channels'}
              description={isAr ? 'اختر كيفية تلقي الإشعارات' : 'Choose how to receive notifications'}
              icon={Bell}
            >
              <div className="pt-1">
                <ToggleRow
                  label={isAr ? 'إشعارات البريد الإلكتروني' : 'Email Notifications'}
                  description={isAr ? 'استلام الإشعارات عبر البريد الإلكتروني' : 'Receive notifications via email'}
                  checked={emailNotifications}
                  onCheckedChange={(v) => { setEmailNotifications(v); markChanged() }}
                  icon={Mail}
                />
                <ToggleRow
                  label={isAr ? 'تنبيهات الرسائل القصيرة' : 'SMS Alerts'}
                  description={isAr ? 'استلام التنبيهات المهمة عبر الرسائل القصيرة' : 'Receive critical alerts via SMS'}
                  checked={smsAlerts}
                  onCheckedChange={(v) => { setSmsAlerts(v); markChanged() }}
                  icon={Phone}
                />
                <ToggleRow
                  label={isAr ? 'الإشعارات الفورية' : 'Push Notifications'}
                  description={isAr ? 'استلام الإشعارات الفورية في المتصفح' : 'Receive push notifications in browser'}
                  checked={pushNotifications}
                  onCheckedChange={(v) => { setPushNotifications(v); markChanged() }}
                  icon={Bell}
                />
                <ToggleRow
                  label={isAr ? 'أصوات الإشعارات' : 'Notification Sounds'}
                  description={isAr ? 'تشغيل صوت عند وصول إشعار جديد' : 'Play a sound when a new notification arrives'}
                  checked={notificationSounds}
                  onCheckedChange={(v) => { setNotificationSounds(v); markChanged() }}
                  icon={notificationSounds ? Volume2 : VolumeX}
                />
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'أنواع الإشعارات' : 'Notification Types'}
              description={isAr ? 'تكوين التنبيهات حسب النوع' : 'Configure alerts by category'}
              icon={Settings}
            >
              <div className="pt-1">
                <ToggleRow
                  label={isAr ? 'تذكير المواعيد' : 'Appointment Reminders'}
                  description={isAr ? 'تذكير المرضى بالمواعيد القادمة' : 'Remind patients of upcoming appointments'}
                  checked={appointmentReminders}
                  onCheckedChange={(v) => { setAppointmentReminders(v); markChanged() }}
                  icon={Clock}
                />
                <ToggleRow
                  label={isAr ? 'تنبيهات المختبر' : 'Lab Result Alerts'}
                  description={isAr ? 'تنبيهات النتائج الحرجة وغير الطبيعية' : 'Critical and abnormal result alerts'}
                  checked={labResultAlerts}
                  onCheckedChange={(v) => { setLabResultAlerts(v); markChanged() }}
                  icon={AlertCircle}
                />
                <ToggleRow
                  label={isAr ? 'تنبيهات الفواتير' : 'Billing Alerts'}
                  description={isAr ? 'تنبيهات الفواتير المتأخرة والمدفوعات' : 'Overdue invoice and payment alerts'}
                  checked={billingAlerts}
                  onCheckedChange={(v) => { setBillingAlerts(v); markChanged() }}
                  icon={Mail}
                />
                <ToggleRow
                  label={isAr ? 'تنبيهات النظام' : 'System Alerts'}
                  description={isAr ? 'تنبيهات الصيانة والتحديثات' : 'Maintenance and update notifications'}
                  checked={systemAlerts}
                  onCheckedChange={(v) => { setSystemAlerts(v); markChanged() }}
                  icon={Server}
                />
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        {/* ═══════ Security Tab ═══════ */}
        <TabsContent value="security" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard
              title={isAr ? 'المصادقة والأمان' : 'Authentication & Security'}
              description={isAr ? 'إعدادات أمان الحسابات' : 'Account security settings'}
              icon={Shield}
            >
              <div className="pt-1">
                <ToggleRow
                  label={isAr ? 'المصادقة الثنائية (2FA)' : 'Two-Factor Authentication (2FA)'}
                  description={isAr ? 'فرض المصادقة الثنائية لجميع المستخدمين' : 'Enforce 2FA for all user accounts'}
                  checked={twoFactorAuth}
                  onCheckedChange={(v) => { setTwoFactorAuth(v); markChanged() }}
                  icon={ShieldCheck}
                />
                <SelectRow
                  label={isAr ? 'مهلة الجلسة' : 'Session Timeout'}
                  icon={Timer}
                  value={sessionTimeout}
                  onValueChange={(v) => { setSessionTimeout(v); markChanged() }}
                  options={[
                    { value: '15', label: isAr ? '15 دقيقة' : '15 minutes' },
                    { value: '30', label: isAr ? '30 دقيقة' : '30 minutes' },
                    { value: '60', label: isAr ? 'ساعة واحدة' : '1 hour' },
                    { value: '120', label: isAr ? 'ساعتان' : '2 hours' },
                    { value: '480', label: isAr ? '8 ساعات' : '8 hours' },
                  ]}
                />
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'سياسة كلمة المرور' : 'Password Policy'}
              description={isAr ? 'متطلبات قوة كلمة المرور' : 'Password strength requirements'}
              icon={KeyRound}
            >
              <div className="pt-1">
                <SelectRow
                  label={isAr ? 'الحد الأدنى للطول' : 'Minimum Length'}
                  icon={Key}
                  value={passwordMinLength}
                  onValueChange={(v) => { setPasswordMinLength(v); markChanged() }}
                  options={[
                    { value: '6', label: '6' },
                    { value: '8', label: '8' },
                    { value: '10', label: '10' },
                    { value: '12', label: '12' },
                    { value: '16', label: '16' },
                  ]}
                />
                <ToggleRow
                  label={isAr ? 'يتطلب أحرفاً خاصة' : 'Require Special Characters'}
                  description={isAr ? 'يجب أن تحتوي على أحرف خاصة (!@#$%...)' : 'Must include special characters (!@#$%...)'}
                  checked={requireSpecialChars}
                  onCheckedChange={(v) => { setRequireSpecialChars(v); markChanged() }}
                  icon={Key}
                />
                <ToggleRow
                  label={isAr ? 'يتطلب أرقاماً' : 'Require Numbers'}
                  description={isAr ? 'يجب أن تحتوي على أرقام على الأقل' : 'Must include at least one number'}
                  checked={requireNumbers}
                  onCheckedChange={(v) => { setRequireNumbers(v); markChanged() }}
                  icon={Key}
                />
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'حماية البيانات' : 'Data Protection'}
              description={isAr ? 'إعدادات النسخ الاحتياطي والتدقيق' : 'Backup and audit settings'}
              icon={HardDrive}
            >
              <div className="pt-1">
                <ToggleRow
                  label={isAr ? 'النسخ الاحتياطي التلقائي' : 'Automatic Backup'}
                  description={isAr ? 'نسخ احتياطي تلقائي يومي للبيانات' : 'Daily automatic data backup'}
                  checked={autoBackup}
                  onCheckedChange={(v) => { setAutoBackup(v); markChanged() }}
                  icon={HardDrive}
                />
                <ToggleRow
                  label={isAr ? 'سجل التدقيق' : 'Audit Log'}
                  description={isAr ? 'تسجيل جميع أنشطة المستخدمين' : 'Log all user activities for compliance'}
                  checked={auditLog}
                  onCheckedChange={(v) => { setAuditLog(v); markChanged() }}
                  icon={Eye}
                />
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        {/* ═══════ Integration Tab ═══════ */}
        <TabsContent value="integration" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard
              title={isAr ? 'مفاتيح API' : 'API Keys'}
              description={isAr ? 'إدارة مفاتيح واجهة البرمجة' : 'Manage API access keys'}
              icon={Key}
            >
              <div className="pt-2 space-y-4">
                <ToggleRow
                  label={isAr ? 'تفعيل API' : 'API Enabled'}
                  description={isAr ? 'تفعيل الوصول لواجهة البرمجة' : 'Enable external API access'}
                  checked={apiKeyEnabled}
                  onCheckedChange={(v) => { setApiKeyEnabled(v); markChanged() }}
                  icon={Globe}
                />
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {isAr ? 'مفتاح API المباشر' : 'Live API Key'}
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="password"
                      value={apiKeyValue}
                      readOnly
                      className="h-9 text-xs font-mono"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0"
                      onClick={handleCopyKey}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'إعدادات الويب هوك' : 'Webhook Settings'}
              description={isAr ? 'تكوين عناوين الويب هوك للإشعارات' : 'Configure webhook URLs for event notifications'}
              icon={Webhook}
            >
              <div className="pt-2 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {isAr ? 'عنوان الويب هوك' : 'Webhook URL'}
                  </Label>
                  <Input
                    value={webhookUrl}
                    onChange={(e) => { setWebhookUrl(e.target.value); markChanged() }}
                    className="h-9 text-xs font-mono"
                    placeholder="https://..."
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 me-1" />
                    {isAr ? 'نشط' : 'Active'}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {isAr ? 'آخر عملية ناجحة: 5 دقائق مضت' : 'Last successful delivery: 5 min ago'}
                  </span>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'HL7 / FHIR' : 'HL7 / FHIR'}
              description={isAr ? 'تكوين معايير التشغيل البيني الصحي' : 'Healthcare interoperability standards'}
              icon={Heart}
            >
              <div className="pt-1">
                <ToggleRow
                  label={isAr ? 'HL7 v2' : 'HL7 v2 Messaging'}
                  description={isAr ? 'تفعيل رسائل HL7 v2' : 'Enable HL7 v2 message support'}
                  checked={hl7Enabled}
                  onCheckedChange={(v) => { setHl7Enabled(v); markChanged() }}
                  icon={Activity}
                />
                <ToggleRow
                  label={isAr ? 'FHIR R4' : 'FHIR R4 API'}
                  description={isAr ? 'تفعيل واجهة FHIR R4' : 'Enable FHIR R4 REST API'}
                  checked={fhirEnabled}
                  onCheckedChange={(v) => { setFhirEnabled(v); markChanged() }}
                  icon={Heart}
                />
                {fhirEnabled && (
                  <div className="py-3.5">
                    <Label className="text-xs font-medium">
                      {isAr ? 'خادم FHIR' : 'FHIR Server'}
                    </Label>
                    <Input
                      value={fhirServer}
                      onChange={(e) => { setFhirServer(e.target.value); markChanged() }}
                      className="h-9 text-xs font-mono mt-1.5"
                      placeholder="https://..."
                    />
                  </div>
                )}
              </div>
            </SectionCard>

            <Card className="medical-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                    <Wifi className="w-4 h-4 text-[#038387]" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">
                      {isAr ? 'حالة الاتصال' : 'Connection Status'}
                    </CardTitle>
                    <CardDescription className="text-[10px]">
                      {isAr ? 'الاتصال بالأنظمة الخارجية' : 'External system connections'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { name: isAr ? 'نظام المختبر' : 'Lab System', status: labSystemConnected, latency: '12ms' },
                    { name: isAr ? 'شركة التأمين' : 'Insurance API', status: insuranceConnected, latency: '45ms' },
                    { name: isAr ? 'نظام الصيدلية' : 'Pharmacy DB', status: pharmacyConnected, latency: '8ms' },
                    { name: 'HL7 / FHIR', status: hl7Enabled, latency: hl7Enabled ? '23ms' : '—' },
                  ].map((conn) => (
                    <div
                      key={conn.name}
                      className="flex items-center gap-3 p-2.5 rounded-lg border hover:bg-muted/20 transition-colors"
                    >
                      <div className={`w-2 h-2 rounded-full ${conn.status ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <span className="text-sm flex-1">{conn.name}</span>
                      <Badge
                        variant="secondary"
                        className={`text-[10px] ${
                          conn.status
                            ? 'bg-emerald-500/10 text-emerald-600'
                            : 'bg-rose-500/10 text-rose-600'
                        }`}
                      >
                        {conn.status
                          ? isAr ? 'متصل' : 'Connected'
                          : isAr ? 'غير متصل' : 'Disconnected'}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-mono w-12 text-end">
                        {conn.latency}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ═══════ About Tab ═══════ */}
        <TabsContent value="about" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard
              title={isAr ? 'معلومات النظام' : 'System Information'}
              description={isAr ? 'تفاصيل إصدار وترخيص النظام' : 'Version and license details'}
              icon={Info}
            >
              <div className="pt-3 space-y-3">
                {[
                  { label: isAr ? 'اسم المنتج' : 'Product', value: 'MedCore ERP' },
                  { label: isAr ? 'إصدار النظام' : 'Version', value: 'v2.4.1' },
                  { label: isAr ? 'رقم البناء' : 'Build', value: '2025.01.15.1' },
                  { label: isAr ? 'آخر تحديث' : 'Last Updated', value: 'Jan 15, 2025' },
                  { label: isAr ? 'الترخيص' : 'License', value: 'Enterprise' },
                  { label: isAr ? 'انتهاء الترخيص' : 'License Expiry', value: 'Dec 31, 2025' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{item.label}</span>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {item.value}
                    </Badge>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              title={isAr ? 'صحة النظام' : 'System Health'}
              description={isAr ? 'حالة تشغيل النظام' : 'System operational status'}
              icon={Activity}
            >
              <div className="pt-3 space-y-3">
                {[
                  {
                    label: isAr ? 'الخادم' : 'Server',
                    value: 'Next.js 16 · Port 3000',
                    status: 'healthy' as const,
                  },
                  {
                    label: isAr ? 'قاعدة البيانات' : 'Database',
                    value: 'SQLite · 24.5 MB',
                    status: 'healthy' as const,
                  },
                  {
                    label: isAr ? 'الذاكرة' : 'Memory',
                    value: '2.4 GB / 8 GB',
                    status: 'warning' as const,
                  },
                  {
                    label: isAr ? 'التخزين' : 'Storage',
                    value: '156 GB / 500 GB',
                    status: 'healthy' as const,
                  },
                  {
                    label: isAr ? 'آخر نسخ احتياطي' : 'Last Backup',
                    value: 'Jan 15, 03:00 AM',
                    status: 'healthy' as const,
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          item.status === 'healthy'
                            ? 'bg-emerald-500'
                            : item.status === 'warning'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                      />
                      <span className="text-muted-foreground">{item.label}</span>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`font-mono text-xs ${
                        item.status === 'healthy'
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : item.status === 'warning'
                            ? 'bg-amber-500/10 text-amber-600'
                            : 'bg-rose-500/10 text-rose-600'
                      }`}
                    >
                      {item.value}
                    </Badge>
                  </div>
                ))}
              </div>
            </SectionCard>

            <Card className="medical-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-[#038387]" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">
                      {isAr ? 'بيئة التشغيل' : 'Runtime Environment'}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { label: 'Runtime', value: 'Bun 1.2.x' },
                    { label: 'Framework', value: 'Next.js 16 (App Router)' },
                    { label: 'Language', value: 'TypeScript 5' },
                    { label: 'Styling', value: 'Tailwind CSS 4' },
                    { label: 'UI Library', value: 'shadcn/ui (New York)' },
                    { label: 'ORM', value: 'Prisma (SQLite)' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="text-xs font-mono">{item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                    <Database className="w-4 h-4 text-[#038387]" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">
                      {isAr ? 'المكونات النشطة' : 'Active Modules'}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: isAr ? 'المرضى' : 'Patients', active: true },
                    { name: isAr ? 'المواعيد' : 'Appointments', active: true },
                    { name: isAr ? 'المختبر' : 'Laboratory', active: true },
                    { name: isAr ? 'الصيدلية' : 'Pharmacy', active: true },
                    { name: isAr ? 'الفواتير' : 'Billing', active: true },
                    { name: isAr ? 'الغرف' : 'Rooms', active: true },
                    { name: isAr ? 'التمريض' : 'Nursing', active: true },
                    { name: isAr ? 'الموارد البشرية' : 'HR', active: true },
                    { name: isAr ? 'الطب عن بعد' : 'Telemedicine', active: true },
                    { name: isAr ? 'المساعد الذكي' : 'AI Assistant', active: true },
                  ].map((mod) => (
                    <div
                      key={mod.name}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/20 text-xs"
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${mod.active ? 'bg-emerald-500' : 'bg-muted-foreground/30'}`} />
                      <span className={mod.active ? '' : 'text-muted-foreground'}>{mod.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

/* ─── Helper icon for date format (avoids import issues) ─── */
function CalendarIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  )
}
