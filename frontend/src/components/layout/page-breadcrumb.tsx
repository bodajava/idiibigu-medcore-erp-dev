'use client'

import { useAppStore, type PageKey } from '@/store/app-store'
import { ChevronRight, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PageLabel {
  en: string
  ar: string
  parent?: PageKey
}

const pageLabels = {
  'dashboard': { en: 'Dashboard', ar: 'لوحة التحكم' },
  'patients': { en: 'Patient Records', ar: 'سجلات المرضى', parent: 'dashboard' },
  'patient-detail': { en: 'Patient Details', ar: 'تفاصيل المريض', parent: 'patients' },
  'appointments': { en: 'Appointments', ar: 'المواعيد', parent: 'dashboard' },
  'doctors': { en: 'Doctors', ar: 'الأطباء', parent: 'dashboard' },
  'doctor-detail': { en: 'Doctor Details', ar: 'تفاصيل الطبيب', parent: 'doctors' },
  'prescriptions': { en: 'Prescriptions', ar: 'الوصفات', parent: 'dashboard' },
  'laboratory': { en: 'Laboratory', ar: 'المعمل', parent: 'dashboard' },
  'pharmacy': { en: 'Pharmacy', ar: 'الصيدلية', parent: 'dashboard' },
  'billing': { en: 'Billing', ar: 'الفواتير', parent: 'dashboard' },
  'insurance': { en: 'Insurance', ar: 'التأمين', parent: 'dashboard' },
  'rooms': { en: 'Room Management', ar: 'إدارة الغرف', parent: 'dashboard' },
  'nursing': { en: 'Nursing', ar: 'التمريض', parent: 'dashboard' },
  'hr': { en: 'Human Resources', ar: 'الموارد البشرية', parent: 'dashboard' },
  'crm': { en: 'CRM', ar: 'إدارة العملاء', parent: 'dashboard' },
  'accounting': { en: 'Accounting', ar: 'المحاسبة', parent: 'dashboard' },
  'reports': { en: 'Reports', ar: 'التقارير', parent: 'dashboard' },
  'ai-assistant': { en: 'AI Assistant', ar: 'مساعد الذكاء', parent: 'dashboard' },
  'settings': { en: 'Settings', ar: 'الإعدادات', parent: 'dashboard' },
  'notifications': { en: 'Notifications', ar: 'الإشعارات', parent: 'dashboard' },
  'telemedicine': { en: 'Telemedicine', ar: 'الطب عن بعد', parent: 'dashboard' },
  'profile': { en: 'Profile', ar: 'الملف الشخصي', parent: 'dashboard' },
} satisfies Record<PageKey, PageLabel>

export function PageBreadcrumb() {
  const { currentPage, setCurrentPage, language } = useAppStore()
  const isAr = language === 'ar'

  const current: PageLabel = pageLabels[currentPage] || { en: currentPage, ar: currentPage }

  if (currentPage === 'dashboard') return null

  const breadcrumbs: { label: string; page?: PageKey }[] = [
    { label: isAr ? 'الرئيسية' : 'Home', page: 'dashboard' }
  ]

  if (current.parent) {
    const parent = pageLabels[current.parent]
    if (parent) {
      breadcrumbs.push({ label: isAr ? parent.ar : parent.en, page: current.parent })
    }
  }

  breadcrumbs.push({ label: isAr ? current.ar : current.en })

  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
      {breadcrumbs.map((crumb, i) => (
        <div key={i} className="flex items-center gap-1">
          {i === 0 && <Home className="w-3.5 h-3.5" />}
          {i > 0 && (
            <ChevronRight className={`w-3 h-3 ${isAr ? 'rotate-180' : ''}`} />
          )}
          {crumb.page ? (
            <Button
              variant="link"
              className="h-auto p-0 text-xs font-normal text-muted-foreground hover:text-foreground"
              onClick={() => {
                if (crumb.page) {
                  setCurrentPage(crumb.page)
                }
              }}
            >
              {crumb.label}
            </Button>
          ) : (
            <span className="text-xs font-medium text-foreground">{crumb.label}</span>
          )}
        </div>
      ))}
    </nav>
  )
}
