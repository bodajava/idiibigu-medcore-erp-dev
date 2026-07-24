'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/store/app-store'
import { AppSidebar } from '@/components/layout/sidebar'
import { AppHeader } from '@/components/layout/header'
import { DashboardPage } from '@/components/dashboard/dashboard-page'
import { PatientsPage } from '@/components/patients/patients-page'
import { PatientDetailPage } from '@/components/patients/patient-detail-page'
import { AppointmentsPage } from '@/components/appointments/appointments-page'
import { DoctorsPage } from '@/components/doctors/doctors-page'
import { DoctorDetailPage } from '@/components/doctors/doctor-detail-page'
import { PrescriptionsPage } from '@/components/prescriptions/prescriptions-page'
import { LaboratoryPage } from '@/components/laboratory/laboratory-page'
import { PharmacyPage } from '@/components/pharmacy/pharmacy-page'
import { BillingPage } from '@/components/billing/billing-page'
import { RoomsPage } from '@/components/rooms/rooms-page'
import { NursingPage } from '@/components/nursing/nursing-page'
import { HRPage } from '@/components/hr/hr-page'
import { CRMPage } from '@/components/crm/crm-page'
import { AccountingPage } from '@/components/accounting/accounting-page'
import { ReportsPage } from '@/components/reports/reports-page'
import { AIAssistantPage } from '@/components/ai-assistant/ai-assistant-page'
import { SettingsPage } from '@/components/settings/settings-page'
import { NotificationsPage } from '@/components/notifications/notifications-page'
import { motion, AnimatePresence } from 'framer-motion'

const pageComponents: Record<string, React.ComponentType> = {
  'dashboard': DashboardPage,
  'patients': PatientsPage,
  'patient-detail': PatientDetailPage,
  'appointments': AppointmentsPage,
  'doctors': DoctorsPage,
  'doctor-detail': DoctorDetailPage,
  'prescriptions': PrescriptionsPage,
  'laboratory': LaboratoryPage,
  'pharmacy': PharmacyPage,
  'billing': BillingPage,
  'rooms': RoomsPage,
  'nursing': NursingPage,
  'hr': HRPage,
  'crm': CRMPage,
  'accounting': AccountingPage,
  'reports': ReportsPage,
  'ai-assistant': AIAssistantPage,
  'settings': SettingsPage,
  'notifications': NotificationsPage,
}

export default function Home() {
  const { currentPage, sidebarOpen, language, dir } = useAppStore()

  useEffect(() => {
    document.documentElement.dir = dir
    document.documentElement.lang = language
  }, [dir, language])

  const PageComponent = pageComponents[currentPage] || DashboardPage

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <motion.main
        initial={false}
        animate={{
          marginRight: dir === 'rtl' && sidebarOpen ? 272 : 0,
          marginLeft: dir === 'ltr' && sidebarOpen ? 272 : 0,
        }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="min-h-screen flex flex-col"
      >
        <AppHeader />
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1 p-6"
          >
            <PageComponent />
          </motion.div>
        </AnimatePresence>
      </motion.main>
    </div>
  )
}
