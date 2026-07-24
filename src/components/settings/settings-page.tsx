'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Settings, Building2, Stethoscope, Palette, Users, Bell, Plug,
  Globe, Mail, Phone, MapPin, Clock, Shield, Database, Save, Upload,
  Check, AlertCircle, Info, Key, Lock, Monitor, Server, HardDrive,
  RefreshCw, ExternalLink, ChevronRight
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useCallback } from 'react'
import { toast } from 'sonner'

function ToggleRow({ label, description, checked, onCheckedChange, icon: Icon }: {
  label: string; description: string; checked: boolean; onCheckedChange: (v: boolean) => void; icon?: typeof Settings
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

function ValidatedField({ label, placeholder, value, onChange, type = 'text', validationFn, icon: Icon }: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void; type?: string; validationFn?: (v: string) => 'valid' | 'invalid' | 'none'; icon?: typeof Settings
}) {
  const validationState = validationFn ? validationFn(value) : 'none'
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium flex items-center gap-1.5">
        {Icon && <Icon className="w-3 h-3 text-muted-foreground" />}
        {label}
      </Label>
      <div className="relative">
        <Input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-9 text-sm ps-9 ${validationState === 'valid' ? 'border-emerald-500 focus-visible:ring-emerald-500/30' : validationState === 'invalid' ? 'border-rose-500 focus-visible:ring-rose-500/30' : ''}`}
        />
        {validationState === 'valid' && (
          <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
        )}
        {validationState === 'invalid' && (
          <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500" />
        )}
      </div>
      {validationState === 'invalid' && (
        <p className="text-[10px] text-rose-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {label} {label.includes('@') ? 'format is invalid' : 'is required'}
        </p>
      )}
    </div>
  )
}

function SectionCard({ title, description, icon: Icon, children }: {
  title: string; description: string; icon: typeof Settings; children: React.ReactNode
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

export function SettingsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [hasChanges, setHasChanges] = useState(false)
  const [saving, setSaving] = useState(false)

  const [hospitalName, setHospitalName] = useState('MedERP General Hospital')
  const [hospitalEmail, setHospitalEmail] = useState('info@mederp-hospital.com')
  const [hospitalPhone, setHospitalPhone] = useState('+1-555-0100')
  const [hospitalAddress, setHospitalAddress] = useState('100 Medical Center Blvd, Health City')
  const [hospitalWebsite, setHospitalWebsite] = useState('www.mederp-hospital.com')

  const [primaryColor, setPrimaryColor] = useState('#038387')
  const [logoUpload, setLogoUpload] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [compactView, setCompactView] = useState(false)
  const [animationsEnabled, setAnimationsEnabled] = useState(true)

  const [emailNotifications, setEmailNotifications] = useState(true)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [appointmentReminders, setAppointmentReminders] = useState(true)
  const [labResultAlerts, setLabResultAlerts] = useState(true)
  const [billingAlerts, setBillingAlerts] = useState(true)
  const [systemAlerts, setSystemAlerts] = useState(true)
  const [dailyReportEmail, setDailyReportEmail] = useState(true)

  const [ehrIntegration, setEhrIntegration] = useState(false)
  const [labSystemIntegration, setLabSystemIntegration] = useState(true)
  const [insuranceIntegration, setInsuranceIntegration] = useState(true)
  const [pharmacyIntegration, setPharmacyIntegration] = useState(true)
  const [telemedicineEnabled, setTelemedicineEnabled] = useState(true)
  const [aiAssistantEnabled, setAiAssistantEnabled] = useState(true)
  const [autoBackup, setAutoBackup] = useState(true)
  const [twoFactorAuth, setTwoFactorAuth] = useState(false)

  const [timezone, setTimezone] = useState('UTC+0')
  const [dateFormat, setDateFormat] = useState('YYYY-MM-DD')
  const [languagePref, setLanguagePref] = useState('en')
  const [currency, setCurrency] = useState('USD')

  const markChanged = useCallback(() => setHasChanges(true), [])

  const handleSave = useCallback(() => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setHasChanges(false)
      toast.success(isAr ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully', {
        description: isAr ? 'تم تحديث جميع التغييرات' : 'All changes have been updated',
      })
    }, 800)
  }, [isAr])

  const tabs = [
    { id: 'general', label: isAr ? 'عام' : 'General', icon: Building2 },
    { id: 'medical', label: isAr ? 'طبي' : 'Medical', icon: Stethoscope },
    { id: 'branding', label: isAr ? 'العلامة التجارية' : 'Branding', icon: Palette },
    { id: 'users', label: isAr ? 'المستخدمون' : 'Users', icon: Users },
    { id: 'notifications', label: isAr ? 'الإشعارات' : 'Notifications', icon: Bell },
    { id: 'integrations', label: isAr ? 'التكاملات' : 'Integrations', icon: Plug },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#038387]/10 flex items-center justify-center shadow-sm">
            <Settings className="w-6 h-6 text-[#038387]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'إعدادات النظام' : 'System Settings'}</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isAr ? 'تكوين وإدارة إعدادات المستشفى' : 'Configure and manage hospital settings'}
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
            {saving ? (isAr ? 'جارٍ الحفظ...' : 'Saving...') : (isAr ? 'حفظ التغييرات' : 'Save Changes')}
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-6" onValueChange={() => {}}>
        <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger key={tab.id} value={tab.id} className="text-xs gap-1.5 px-3 py-2 data-[state=active]:bg-[#038387] data-[state=active]:text-white">
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title={isAr ? 'معلومات المستشفى' : 'Hospital Information'} description={isAr ? 'الاسم ومعلومات الاتصال الأساسية' : 'Basic name and contact information'} icon={Building2}>
              <div className="pt-2 space-y-4">
                <ValidatedField
                  label={isAr ? 'اسم المستشفى' : 'Hospital Name'}
                  placeholder="Enter hospital name"
                  value={hospitalName}
                  onChange={(v) => { setHospitalName(v); markChanged() }}
                  validationFn={(v) => v.length >= 3 ? 'valid' : v.length === 0 ? 'none' : 'invalid'}
                  icon={Building2}
                />
                <ValidatedField
                  label={isAr ? 'البريد الإلكتروني' : 'Email'}
                  placeholder="admin@hospital.com"
                  value={hospitalEmail}
                  onChange={(v) => { setHospitalEmail(v); markChanged() }}
                  validationFn={(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'valid' : v.length === 0 ? 'none' : 'invalid'}
                  icon={Mail}
                />
                <ValidatedField
                  label={isAr ? 'الهاتف' : 'Phone'}
                  placeholder="+1-555-0000"
                  value={hospitalPhone}
                  onChange={(v) => { setHospitalPhone(v); markChanged() }}
                  icon={Phone}
                />
                <ValidatedField
                  label={isAr ? 'الموقع الإلكتروني' : 'Website'}
                  placeholder="www.hospital.com"
                  value={hospitalWebsite}
                  onChange={(v) => { setHospitalWebsite(v); markChanged() }}
                  icon={Globe}
                />
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-muted-foreground" />
                    {isAr ? 'العنوان' : 'Address'}
                  </Label>
                  <Textarea
                    placeholder="Enter hospital address"
                    value={hospitalAddress}
                    onChange={(e) => { setHospitalAddress(e.target.value); markChanged() }}
                    className="text-sm min-h-[60px]"
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard title={isAr ? 'المنطقة والتنسيق' : 'Locale & Format'} description={isAr ? 'إعدادات المنطقة الزمنية والتنسيق' : 'Timezone and format configuration'} icon={Globe}>
              <div className="pt-2 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'المنطقة الزمنية' : 'Timezone'}</Label>
                  <Select value={timezone} onValueChange={(v) => { setTimezone(v); markChanged() }}>
                    <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC+0">UTC+0 (London)</SelectItem>
                      <SelectItem value="UTC+1">UTC+1 (Paris/Berlin)</SelectItem>
                      <SelectItem value="UTC+3">UTC+3 (Riyadh/Moscow)</SelectItem>
                      <SelectItem value="UTC+4">UTC+4 (Dubai)</SelectItem>
                      <SelectItem value="UTC+5.5">UTC+5:30 (Mumbai)</SelectItem>
                      <SelectItem value="UTC+8">UTC+8 (Singapore)</SelectItem>
                      <SelectItem value="UTC-5">UTC-5 (New York)</SelectItem>
                      <SelectItem value="UTC-8">UTC-8 (Los Angeles)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'تنسيق التاريخ' : 'Date Format'}</Label>
                  <Select value={dateFormat} onValueChange={(v) => { setDateFormat(v); markChanged() }}>
                    <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (2025-01-15)</SelectItem>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY (15/01/2025)</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (01/15/2025)</SelectItem>
                      <SelectItem value="DD-MMM-YYYY">DD-MMM-YYYY (15-Jan-2025)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'اللغة' : 'Language'}</Label>
                  <Select value={languagePref} onValueChange={(v) => { setLanguagePref(v); markChanged() }}>
                    <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="ar">العربية (Arabic)</SelectItem>
                      <SelectItem value="fr">Français (French)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'العملة' : 'Currency'}</Label>
                  <Select value={currency} onValueChange={(v) => { setCurrency(v); markChanged() }}>
                    <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($) - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR (€) - Euro</SelectItem>
                      <SelectItem value="GBP">GBP (£) - British Pound</SelectItem>
                      <SelectItem value="SAR">SAR (﷼) - Saudi Riyal</SelectItem>
                      <SelectItem value="AED">AED (د.إ) - UAE Dirham</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        {/* Medical Tab */}
        <TabsContent value="medical" className="space-y-4">
          <SectionCard title={isAr ? 'الإعدادات الطبية' : 'Medical Settings'} description={isAr ? 'تكوين الإعدادات المتعلقة بالممارسة الطبية' : 'Configure medical practice settings'} icon={Stethoscope}>
            <div className="pt-1">
              <ToggleRow
                label={isAr ? 'السجلات الطبية الإلكترونية' : 'Electronic Health Records'}
                description={isAr ? 'تفعيل نظام السجلات الطبية الإلكترونية' : 'Enable EHR system integration'}
                checked={ehrIntegration} onCheckedChange={(v) => { setEhrIntegration(v); markChanged() }}
                icon={Monitor}
              />
              <ToggleRow
                label={isAr ? 'الطب عن بعد' : 'Telemedicine'}
                description={isAr ? 'تفعيل استشارات الطب عن بعد' : 'Enable telemedicine consultations'}
                checked={telemedicineEnabled} onCheckedChange={(v) => { setTelemedicineEnabled(v); markChanged() }}
                icon={Globe}
              />
              <ToggleRow
                label={isAr ? 'المساعد الذكي' : 'AI Assistant'}
                description={isAr ? 'تفعيل مساعد الذكاء الاصطناعي الطبي' : 'Enable AI medical assistant'}
                checked={aiAssistantEnabled} onCheckedChange={(v) => { setAiAssistantEnabled(v); markChanged() }}
                icon={Settings}
              />
              <ToggleRow
                label={isAr ? 'تنبيهات نتائج المختبر' : 'Lab Result Alerts'}
                description={isAr ? 'إرسال تنبيهات تلقائية عند نتائج حرجة' : 'Auto-alert on critical lab results'}
                checked={labResultAlerts} onCheckedChange={(v) => { setLabResultAlerts(v); markChanged() }}
                icon={Bell}
              />
            </div>
          </SectionCard>

          <SectionCard title={isAr ? 'معلومات النظام' : 'System Information'} description={isAr ? 'معلومات تشغيل النظام' : 'System operational information'} icon={Server}>
            <div className="pt-3 space-y-3">
              {[
                { label: isAr ? 'إصدار النظام' : 'System Version', value: 'v2.4.1' },
                { label: isAr ? 'آخر تحديث' : 'Last Updated', value: 'Jan 14, 2025' },
                { label: isAr ? 'قاعدة البيانات' : 'Database', value: 'SQLite · 24.5 MB' },
                { label: isAr ? 'الخادم' : 'Server', value: 'Next.js 16 · Port 3000' },
                { label: isAr ? 'آخر نسخ احتياطي' : 'Last Backup', value: 'Jan 15, 03:00 AM' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  <Badge variant="secondary" className="font-mono text-xs">{item.value}</Badge>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        {/* Branding Tab */}
        <TabsContent value="branding" className="space-y-4">
          <SectionCard title={isAr ? 'العلامة التجارية' : 'Branding'} description={isAr ? 'تخصيص مظهر النظام' : 'Customize the system appearance'} icon={Palette}>
            <div className="pt-2 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'اللون الأساسي' : 'Primary Color'}</Label>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl border-2 border-border shadow-sm" style={{ backgroundColor: primaryColor }} />
                    <div className="flex-1">
                      <Input
                        placeholder="#038387"
                        value={primaryColor}
                        onChange={(e) => { setPrimaryColor(e.target.value); markChanged() }}
                        className="h-9 text-sm font-mono"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'شعار المستشفى' : 'Hospital Logo'}</Label>
                  <Button variant="outline" className={`w-full h-10 text-sm gap-2 ${logoUpload ? 'border-emerald-500 text-emerald-600' : ''}`} onClick={() => { setLogoUpload(!logoUpload); markChanged() }}>
                    {logoUpload ? <><Check className="w-4 h-4" /> {isAr ? 'تم الرفع' : 'Uploaded'}</> : <><Upload className="w-4 h-4" /> {isAr ? 'رفع شعار' : 'Upload Logo'}</>}
                  </Button>
                </div>
              </div>
              <Separator />
              <ToggleRow
                label={isAr ? 'الوضع الداكن' : 'Dark Mode'}
                description={isAr ? 'تفعيل المظهر الداكن' : 'Enable dark appearance'}
                checked={darkMode} onCheckedChange={(v) => { setDarkMode(v); markChanged() }}
                icon={Monitor}
              />
              <ToggleRow
                label={isAr ? 'عرض مضغوط' : 'Compact View'}
                description={isAr ? 'تقليل المسافات في الواجهة' : 'Reduce spacing in UI'}
                checked={compactView} onCheckedChange={(v) => { setCompactView(v); markChanged() }}
                icon={SlidersHorizontal}
              />
              <ToggleRow
                label={isAr ? 'الرسوم المتحركة' : 'Animations'}
                description={isAr ? 'تفعيل الرسوم المتحركة في الواجهة' : 'Enable UI animations'}
                checked={animationsEnabled} onCheckedChange={(v) => { setAnimationsEnabled(v); markChanged() }}
                icon={RefreshCw}
              />
            </div>
          </SectionCard>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <SectionCard title={isAr ? 'الأمان والمصادقة' : 'Security & Auth'} description={isAr ? 'إعدادات أمان الحسابات' : 'Account security settings'} icon={Shield}>
            <div className="pt-1">
              <ToggleRow
                label={isAr ? 'المصادقة الثنائية' : 'Two-Factor Authentication'}
                description={isAr ? 'فرض المصادقة الثنائية لجميع المستخدمين' : 'Enforce 2FA for all users'}
                checked={twoFactorAuth} onCheckedChange={(v) => { setTwoFactorAuth(v); markChanged() }}
                icon={Lock}
              />
              <ToggleRow
                label={isAr ? 'النسخ الاحتياطي التلقائي' : 'Automatic Backup'}
                description={isAr ? 'نسخ احتياطي تلقائي يومي للبيانات' : 'Daily automatic data backup'}
                checked={autoBackup} onCheckedChange={(v) => { setAutoBackup(v); markChanged() }}
                icon={HardDrive}
              />
            </div>
          </SectionCard>

          <Card className="medical-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                    <Users className="w-4 h-4 text-[#038387]" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">{isAr ? 'الأدوار المتاحة' : 'Available Roles'}</CardTitle>
                    <CardDescription className="text-[10px]">{isAr ? 'إدارة الأدوار والصلاحيات' : 'Manage roles and permissions'}</CardDescription>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-xs h-7">
                  {isAr ? 'إدارة الأدوار' : 'Manage Roles'}
                  <ChevronRight className="w-3 h-3 ms-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { name: 'Administrator', nameAr: 'مدير النظام', count: 2, color: 'bg-[#038387]' },
                  { name: 'Doctor', nameAr: 'طبيب', count: 6, color: 'bg-emerald-500' },
                  { name: 'Nurse', nameAr: 'ممرض(ة)', count: 8, color: 'bg-rose-500' },
                  { name: 'Receptionist', nameAr: 'موظف استقبال', count: 4, color: 'bg-amber-500' },
                  { name: 'Lab Tech', nameAr: 'فني مختبر', count: 3, color: 'bg-cyan-500' },
                  { name: 'Pharmacist', nameAr: 'صيدلي', count: 2, color: 'bg-violet-500' },
                ].map((role) => (
                  <motion.div
                    key={role.name}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-3 p-3 rounded-xl border hover:bg-muted/30 transition-colors cursor-pointer group"
                  >
                    <div className={`w-10 h-10 rounded-xl ${role.color}/10 flex items-center justify-center shrink-0`}>
                      <div className={`w-3 h-3 rounded-full ${role.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{isAr ? role.nameAr : role.name}</p>
                      <p className="text-[10px] text-muted-foreground">{role.count} {isAr ? 'مستخدم' : 'users'}</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <SectionCard title={isAr ? 'قنوات الإشعارات' : 'Notification Channels'} description={isAr ? 'اختر كيفية تلقي الإشعارات' : 'Choose how to receive notifications'} icon={Bell}>
            <div className="pt-1">
              <ToggleRow label={isAr ? 'إشعارات البريد الإلكتروني' : 'Email Notifications'} description={isAr ? 'استلام الإشعارات عبر البريد' : 'Receive notifications via email'} checked={emailNotifications} onCheckedChange={(v) => { setEmailNotifications(v); markChanged() }} icon={Mail} />
              <ToggleRow label={isAr ? 'إشعارات الرسائل القصيرة' : 'SMS Notifications'} description={isAr ? 'استلام الإشعارات عبر الرسائل القصيرة' : 'Receive notifications via SMS'} checked={smsNotifications} onCheckedChange={(v) => { setSmsNotifications(v); markChanged() }} icon={Phone} />
              <ToggleRow label={isAr ? 'الإشعارات الفورية' : 'Push Notifications'} description={isAr ? 'استلام الإشعارات الفورية في المتصفح' : 'Receive push notifications in browser'} checked={pushNotifications} onCheckedChange={(v) => { setPushNotifications(v); markChanged() }} icon={Bell} />
            </div>
          </SectionCard>

          <SectionCard title={isAr ? 'أنواع الإشعارات' : 'Notification Types'} description={isAr ? 'تكوين التنبيهات حسب النوع' : 'Configure alerts by type'} icon={Settings}>
            <div className="pt-1">
              <ToggleRow label={isAr ? 'تذكير المواعيد' : 'Appointment Reminders'} description={isAr ? 'تذكير المرضى بالمواعيد القادمة' : 'Remind patients of upcoming appointments'} checked={appointmentReminders} onCheckedChange={(v) => { setAppointmentReminders(v); markChanged() }} icon={Clock} />
              <ToggleRow label={isAr ? 'تنبيهات المختبر' : 'Lab Alerts'} description={isAr ? 'تنبيهات النتائج الحرجة والغير طبيعية' : 'Critical and abnormal result alerts'} checked={labResultAlerts} onCheckedChange={(v) => { setLabResultAlerts(v); markChanged() }} icon={Stethoscope} />
              <ToggleRow label={isAr ? 'تنبيهات الفواتير' : 'Billing Alerts'} description={isAr ? 'تنبيهات الفواتير المتأخرة والمدفوعات' : 'Overdue invoice and payment alerts'} checked={billingAlerts} onCheckedChange={(v) => { setBillingAlerts(v); markChanged() }} icon={CreditCard} />
              <ToggleRow label={isAr ? 'تقرير يومي بالبريد' : 'Daily Report Email'} description={isAr ? 'إرسال ملخص يومي بالبريد الإلكتروني' : 'Send daily summary via email'} checked={dailyReportEmail} onCheckedChange={(v) => { setDailyReportEmail(v); markChanged() }} icon={Mail} />
              <ToggleRow label={isAr ? 'تنبيهات النظام' : 'System Alerts'} description={isAr ? 'تنبيهات الصيانة والتحديثات' : 'Maintenance and update notifications'} checked={systemAlerts} onCheckedChange={(v) => { setSystemAlerts(v); markChanged() }} icon={Server} />
            </div>
          </SectionCard>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-4">
          <SectionCard title={isAr ? 'التكاملات الخارجية' : 'External Integrations'} description={isAr ? 'إدارة الاتصالات بالأنظمة الخارجية' : 'Manage connections to external systems'} icon={Plug}>
            <div className="pt-1">
              <ToggleRow label={isAr ? 'نظام المختبر (LIS)' : 'Lab Information System'} description={isAr ? 'الاتصال بنظام إدارة المختبر' : 'Connect to Lab Information Management System'} checked={labSystemIntegration} onCheckedChange={(v) => { setLabSystemIntegration(v); markChanged() }} icon={Stethoscope} />
              <ToggleRow label={isAr ? 'شركات التأمين' : 'Insurance Providers'} description={isAr ? 'الاتصال المباشر بشركات التأمين' : 'Direct connection to insurance providers'} checked={insuranceIntegration} onCheckedChange={(v) => { setInsuranceIntegration(v); markChanged() }} icon={Shield} />
              <ToggleRow label={isAr ? 'نظام الصيدلية' : 'Pharmacy System'} description={isAr ? 'إدارة المخزون والوصفات' : 'Inventory and prescription management'} checked={pharmacyIntegration} onCheckedChange={(v) => { setPharmacyIntegration(v); markChanged() }} icon={Database} />
            </div>
          </SectionCard>

          <Card className="medical-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">{isAr ? 'حالة الاتصال' : 'Connection Status'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { name: 'Lab System', status: 'connected', latency: '12ms' },
                  { name: 'Insurance API', status: 'connected', latency: '45ms' },
                  { name: 'Pharmacy DB', status: 'connected', latency: '8ms' },
                  { name: 'HL7 FHIR', status: 'disconnected', latency: '—' },
                ].map((conn) => (
                  <div key={conn.name} className="flex items-center gap-3 p-2.5 rounded-lg border hover:bg-muted/20 transition-colors">
                    <div className={`w-2 h-2 rounded-full ${conn.status === 'connected' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span className="text-sm flex-1">{conn.name}</span>
                    <Badge variant="secondary" className={`text-[10px] ${conn.status === 'connected' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                      {conn.status === 'connected' ? (isAr ? 'متصل' : 'Connected') : (isAr ? 'غير متصل' : 'Disconnected')}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-mono w-12 text-end">{conn.latency}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
