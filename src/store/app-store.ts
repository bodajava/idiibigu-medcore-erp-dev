import { create } from 'zustand'

export type PageKey =
  | 'dashboard'
  | 'patients'
  | 'patient-detail'
  | 'appointments'
  | 'doctors'
  | 'doctor-detail'
  | 'prescriptions'
  | 'telemedicine'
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
  | 'telemedicine'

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
  // Command Palette
  commandPaletteOpen: boolean
  invoiceDialogOpen: boolean
  reorderDialogOpen: boolean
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
  openInvoiceDialog: () => void
  closeInvoiceDialog: () => void
  openReorderDialog: () => void
  closeReorderDialog: () => void
  openCommandPalette: () => void
  closeCommandPalette: () => void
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
  invoiceDialogOpen: false,
  reorderDialogOpen: false,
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
  openInvoiceDialog: () => set({ invoiceDialogOpen: true }),
  closeInvoiceDialog: () => set({ invoiceDialogOpen: false }),
  openReorderDialog: () => set({ reorderDialogOpen: true }),
  closeReorderDialog: () => set({ reorderDialogOpen: false }),
  commandPaletteOpen: false,
  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
}))
