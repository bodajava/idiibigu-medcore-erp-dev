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
import {
  Settings, Building2, Stethoscope, Palette, Users, Bell, Plug,
  Globe, Mail, Phone, MapPin, Clock, Shield, Database, Save, Upload
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'

function ToggleRow({ label, description, checked, onCheckedChange }: {
  label: string; description: string; checked: boolean; onCheckedChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
}

function SettingField({ label, placeholder, value, onChange }: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">{label}</Label>
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 text-sm"
      />
    </div>
  )
}

export function SettingsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'

  const [hospitalName, setHospitalName] = useState('MedERP General Hospital')
  const [hospitalEmail, setHospitalEmail] = useState('info@mederp-hospital.com')
  const [hospitalPhone, setHospitalPhone] = useState('+1-555-0100')
  const [hospitalAddress, setHospitalAddress] = useState('100 Medical Center Blvd, Health City')
  const [hospitalWebsite, setHospitalWebsite] = useState('www.mederp-hospital.com')

  const [primaryColor, setPrimaryColor] = useState('#038387')
  const [logoUpload, setLogoUpload] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [compactView, setCompactView] = useState(false)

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
          <div className="w-10 h-10 rounded-xl bg-[#038387]/10 flex items-center justify-center">
            <Settings className="w-5 h-5 text-[#038387]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{isAr ? 'إعدادات النظام' : 'System Settings'}</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isAr ? 'تكوين وإدارة إعدادات المستشفى' : 'Configure and manage hospital settings'}
            </p>
          </div>
        </div>
        <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
          <Save className="w-4 h-4 me-2" />
          {isAr ? 'حفظ التغييرات' : 'Save Changes'}
        </Button>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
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
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{isAr ? 'معلومات المستشفى' : 'Hospital Information'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'الاسم ومعلومات الاتصال الأساسية' : 'Basic name and contact information'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SettingField label={isAr ? 'اسم المستشفى' : 'Hospital Name'} placeholder="Enter hospital name" value={hospitalName} onChange={setHospitalName} />
                <SettingField label={isAr ? 'البريد الإلكتروني' : 'Email'} placeholder="admin@hospital.com" value={hospitalEmail} onChange={setHospitalEmail} />
                <SettingField label={isAr ? 'الهاتف' : 'Phone'} placeholder="+1-555-0000" value={hospitalPhone} onChange={setHospitalPhone} />
                <SettingField label={isAr ? 'الموقع الإلكتروني' : 'Website'} placeholder="www.hospital.com" value={hospitalWebsite} onChange={setHospitalWebsite} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{isAr ? 'العنوان' : 'Address'}</Label>
                <Textarea
                  placeholder="Enter hospital address"
                  value={hospitalAddress}
                  onChange={(e) => setHospitalAddress(e.target.value)}
                  className="text-sm min-h-[60px]"
                />
              </div>
              <Separator />
              <div>
                <h4 className="text-sm font-semibold mb-3">{isAr ? 'إعدادات المنطقة الزمنية' : 'Timezone & Locale'}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SettingField label={isAr ? 'المنطقة الزمنية' : 'Timezone'} placeholder="UTC+0" value="UTC+0" onChange={() => {}} />
                  <SettingField label={isAr ? 'تنسيق التاريخ' : 'Date Format'} placeholder="YYYY-MM-DD" value="YYYY-MM-DD" onChange={() => {}} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Medical Tab */}
        <TabsContent value="medical">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{isAr ? 'الإعدادات الطبية' : 'Medical Settings'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'تكوين الإعدادات المتعلقة بالممارسة الطبية' : 'Configure medical practice settings'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-0 divide-y">
              <ToggleRow
                label={isAr ? 'السجلات الطبية الإلكترونية' : 'Electronic Health Records'}
                description={isAr ? 'تفعيل نظام السجلات الطبية الإلكترونية' : 'Enable EHR system integration'}
                checked={ehrIntegration} onCheckedChange={setEhrIntegration}
              />
              <ToggleRow
                label={isAr ? 'الطب عن بعد' : 'Telemedicine'}
                description={isAr ? 'تفعيل استشارات الطب عن بعد' : 'Enable telemedicine consultations'}
                checked={telemedicineEnabled} onCheckedChange={setTelemedicineEnabled}
              />
              <ToggleRow
                label={isAr ? 'المساعد الذكي' : 'AI Assistant'}
                description={isAr ? 'تفعيل مساعد الذكاء الاصطناعي الطبي' : 'Enable AI medical assistant'}
                checked={aiAssistantEnabled} onCheckedChange={setAiAssistantEnabled}
              />
              <ToggleRow
                label={isAr ? 'تنبيهات نتائج المختبر' : 'Lab Result Alerts'}
                description={isAr ? 'إرسال تنبيهات تلقائية عند نتائج حرجة' : 'Auto-alert on critical lab results'}
                checked={labResultAlerts} onCheckedChange={setLabResultAlerts}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Branding Tab */}
        <TabsContent value="branding">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{isAr ? 'العلامة التجارية' : 'Branding'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'تخصيص مظهر النظام' : 'Customize the system appearance'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'اللون الأساسي' : 'Primary Color'}</Label>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg border" style={{ backgroundColor: primaryColor }} />
                    <Input
                      placeholder="#038387"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-9 text-sm flex-1"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">{isAr ? 'شعار المستشفى' : 'Hospital Logo'}</Label>
                  <Button variant="outline" className="w-full h-9 text-sm gap-2" onClick={() => setLogoUpload(!logoUpload)}>
                    <Upload className="w-4 h-4" />
                    {logoUpload ? (isAr ? 'تم الرفع ✓' : 'Uploaded ✓') : (isAr ? 'رفع شعار' : 'Upload Logo')}
                  </Button>
                </div>
              </div>
              <Separator />
              <div className="space-y-0 divide-y">
                <ToggleRow
                  label={isAr ? 'الوضع الداكن' : 'Dark Mode'}
                  description={isAr ? 'تفعيل المظهر الداكن' : 'Enable dark appearance'}
                  checked={darkMode} onCheckedChange={setDarkMode}
                />
                <ToggleRow
                  label={isAr ? 'عرض مضغوط' : 'Compact View'}
                  description={isAr ? 'تقليل المسافات في الواجهة' : 'Reduce spacing in UI'}
                  checked={compactView} onCheckedChange={setCompactView}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{isAr ? 'المستخدمون والأدوار' : 'Users & Roles'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'إدارة المستخدمين والأذونات' : 'Manage users and permissions'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-0 divide-y">
              <ToggleRow
                label={isAr ? 'المصادقة الثنائية' : 'Two-Factor Authentication'}
                description={isAr ? 'فرض المصادقة الثنائية لجميع المستخدمين' : 'Enforce 2FA for all users'}
                checked={twoFactorAuth} onCheckedChange={setTwoFactorAuth}
              />
              <ToggleRow
                label={isAr ? 'النسخ الاحتياطي التلقائي' : 'Automatic Backup'}
                description={isAr ? 'نسخ احتياطي تلقائي يومي للبيانات' : 'Daily automatic data backup'}
                checked={autoBackup} onCheckedChange={setAutoBackup}
              />
            </CardContent>
          </Card>
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base font-semibold">{isAr ? 'الأدوار المتاحة' : 'Available Roles'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { name: 'Administrator', nameAr: 'مدير النظام', count: 2, color: 'text-[#038387] bg-[#038387]/10' },
                  { name: 'Doctor', nameAr: 'طبيب', count: 6, color: 'text-emerald-600 bg-emerald-500/10' },
                  { name: 'Nurse', nameAr: 'ممرض(ة)', count: 8, color: 'text-rose-600 bg-rose-500/10' },
                  { name: 'Receptionist', nameAr: 'موظف استقبال', count: 4, color: 'text-amber-600 bg-amber-500/10' },
                  { name: 'Lab Tech', nameAr: 'فني مختبر', count: 3, color: 'text-cyan-600 bg-cyan-500/10' },
                  { name: 'Pharmacist', nameAr: 'صيدلي', count: 2, color: 'text-violet-600 bg-violet-500/10' },
                ].map((role) => (
                  <div key={role.name} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer">
                    <div className={`w-2 h-8 rounded-full ${role.color.split(' ')[1]}`} />
                    <div>
                      <p className="text-sm font-medium">{isAr ? role.nameAr : role.name}</p>
                      <p className="text-[10px] text-muted-foreground">{role.count} {isAr ? 'مستخدم' : 'users'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{isAr ? 'إعدادات الإشعارات' : 'Notification Preferences'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'تكوين قنوات وتفضيلات الإشعارات' : 'Configure notification channels and preferences'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-0 divide-y">
              <h4 className="text-xs font-semibold text-muted-foreground pt-3">{isAr ? 'القنوات' : 'Channels'}</h4>
              <ToggleRow
                label={isAr ? 'إشعارات البريد الإلكتروني' : 'Email Notifications'}
                description={isAr ? 'استلام الإشعارات عبر البريد' : 'Receive notifications via email'}
                checked={emailNotifications} onCheckedChange={setEmailNotifications}
              />
              <ToggleRow
                label={isAr ? 'إشعارات الرسائل القصيرة' : 'SMS Notifications'}
                description={isAr ? 'استلام الإشعارات عبر الرسائل القصيرة' : 'Receive notifications via SMS'}
                checked={smsNotifications} onCheckedChange={setSmsNotifications}
              />
              <ToggleRow
                label={isAr ? 'الإشعارات الفورية' : 'Push Notifications'}
                description={isAr ? 'استلام الإشعارات الفورية في المتصفح' : 'Receive push notifications in browser'}
                checked={pushNotifications} onCheckedChange={setPushNotifications}
              />
              <h4 className="text-xs font-semibold text-muted-foreground pt-3">{isAr ? 'أنواع الإشعارات' : 'Notification Types'}</h4>
              <ToggleRow
                label={isAr ? 'تذكير المواعيد' : 'Appointment Reminders'}
                description={isAr ? 'تذكير المرضى بالمواعيد القادمة' : 'Remind patients of upcoming appointments'}
                checked={appointmentReminders} onCheckedChange={setAppointmentReminders}
              />
              <ToggleRow
                label={isAr ? 'تنبيهات المختبر' : 'Lab Alerts'}
                description={isAr ? 'تنبيهات النتائج الحرجة والغير طبيعية' : 'Critical and abnormal result alerts'}
                checked={labResultAlerts} onCheckedChange={setLabResultAlerts}
              />
              <ToggleRow
                label={isAr ? 'تنبيهات الفواتير' : 'Billing Alerts'}
                description={isAr ? 'تنبيهات الفواتير المتأخرة والمدفوعات' : 'Overdue invoice and payment alerts'}
                checked={billingAlerts} onCheckedChange={setBillingAlerts}
              />
              <ToggleRow
                label={isAr ? 'تقرير يومي بالبريد' : 'Daily Report Email'}
                description={isAr ? 'إرسال ملخص يومي بالبريد الإلكتروني' : 'Send daily summary via email'}
                checked={dailyReportEmail} onCheckedChange={setDailyReportEmail}
              />
              <ToggleRow
                label={isAr ? 'تنبيهات النظام' : 'System Alerts'}
                description={isAr ? 'تنبيهات الصيانة والتحديثات' : 'Maintenance and update notifications'}
                checked={systemAlerts} onCheckedChange={setSystemAlerts}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{isAr ? 'التكاملات الخارجية' : 'External Integrations'}</CardTitle>
              <CardDescription className="text-xs">{isAr ? 'إدارة الاتصالات بالأنظمة الخارجية' : 'Manage connections to external systems'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-0 divide-y">
              <ToggleRow
                label={isAr ? 'نظام المختبر' : 'Lab Information System (LIS)'}
                description={isAr ? 'الاتصال بنظام إدارة المختبر' : 'Connect to Lab Information Management System'}
                checked={labSystemIntegration} onCheckedChange={setLabSystemIntegration}
              />
              <ToggleRow
                label={isAr ? 'شركات التأمين' : 'Insurance Providers'}
                description={isAr ? 'الاتصال المباشر بشركات التأمين' : 'Direct connection to insurance providers'}
                checked={insuranceIntegration} onCheckedChange={setInsuranceIntegration}
              />
              <ToggleRow
                label={isAr ? 'نظام الصيدلية' : 'Pharmacy System'}
                description={isAr ? 'إدارة المخزون والوصفات' : 'Inventory and prescription management'}
                checked={pharmacyIntegration} onCheckedChange={setPharmacyIntegration}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
