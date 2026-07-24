import { create } from 'zustand'

export type PageKey =
  | 'dashboard'
  | 'patients'
  | 'patient-detail'
  | 'appointments'
  | 'doctors'
  | 'doctor-detail'
  | 'prescriptions'
  | 'laboratory'
  | 'pharmacy'
  | 'billing'
  | 'rooms'
  | 'nursing'
  | 'hr'
  | 'crm'
  | 'accounting'
  | 'reports'
  | 'ai-assistant'
  | 'settings'
  | 'notifications'

export interface AppState {
  currentPage: PageKey
  selectedPatientId: string | null
  selectedDoctorId: string | null
  sidebarOpen: boolean
  language: 'en' | 'ar'
  dir: 'ltr' | 'rtl'
  // Dialogs
  patientDialogOpen: boolean
  appointmentDialogOpen: boolean
  labOrderDialogOpen: boolean
  prescriptionDialogOpen: boolean
  // Actions
  setCurrentPage: (page: PageKey) => void
  setSelectedPatientId: (id: string | null) => void
  setSelectedDoctorId: (id: string | null) => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setLanguage: (lang: 'en' | 'ar') => void
  openPatientDialog: () => void
  closePatientDialog: () => void
  openAppointmentDialog: () => void
  closeAppointmentDialog: () => void
  openLabOrderDialog: () => void
  closeLabOrderDialog: () => void
  openPrescriptionDialog: () => void
  closePrescriptionDialog: () => void
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: 'dashboard',
  selectedPatientId: null,
  selectedDoctorId: null,
  sidebarOpen: true,
  language: 'en',
  dir: 'ltr',
  patientDialogOpen: false,
  appointmentDialogOpen: false,
  labOrderDialogOpen: false,
  prescriptionDialogOpen: false,
  setCurrentPage: (page) => set({ currentPage: page }),
  setSelectedPatientId: (id) => set({ selectedPatientId: id }),
  setSelectedDoctorId: (id) => set({ selectedDoctorId: id }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setLanguage: (lang) => set({ language: lang, dir: lang === 'ar' ? 'rtl' : 'ltr' }),
  openPatientDialog: () => set({ patientDialogOpen: true }),
  closePatientDialog: () => set({ patientDialogOpen: false }),
  openAppointmentDialog: () => set({ appointmentDialogOpen: true }),
  closeAppointmentDialog: () => set({ appointmentDialogOpen: false }),
  openLabOrderDialog: () => set({ labOrderDialogOpen: true }),
  closeLabOrderDialog: () => set({ labOrderDialogOpen: false }),
  openPrescriptionDialog: () => set({ prescriptionDialogOpen: true }),
  closePrescriptionDialog: () => set({ prescriptionDialogOpen: false }),
}))
