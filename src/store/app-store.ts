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
  | 'telemedicine'
  | 'settings'
  | 'notifications'
  | 'profile'

export interface CurrentUser {
  id: string
  email: string
  name: string
  nameAr?: string
  phone?: string
  role: string
  avatar?: string
  permissions: string[]
}

export interface AppState {
  currentPage: PageKey
  selectedPatientId: string | null
  selectedDoctorId: string | null
  sidebarOpen: boolean
  language: 'en' | 'ar'
  dir: 'ltr' | 'rtl'
  // Auth
  isAuthenticated: boolean
  currentUser: CurrentUser | null
  loginPage: boolean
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
  // Auth actions
  login: (user: CurrentUser) => void
  logout: () => void
  setLoginPage: (v: boolean) => void
  // Dialog actions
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

const defaultAdmin: CurrentUser = {
  id: 'admin-001',
  email: 'admin@medcore.com',
  name: 'Dr. Admin User',
  nameAr: 'د. مشرف النظام',
  phone: '+966 50 000 0000',
  role: 'admin',
  avatar: undefined,
  permissions: ['all'],
}

export const useAppStore = create<AppState>((set, get) => ({
  currentPage: 'dashboard',
  selectedPatientId: null,
  selectedDoctorId: null,
  sidebarOpen: true,
  language: 'en',
  dir: 'ltr',
  // Auth defaults - app loads directly for demo
  isAuthenticated: true,
  currentUser: defaultAdmin,
  loginPage: false,
  // Dialogs
  patientDialogOpen: false,
  appointmentDialogOpen: false,
  labOrderDialogOpen: false,
  prescriptionDialogOpen: false,
  invoiceDialogOpen: false,
  reorderDialogOpen: false,
  // Actions
  setCurrentPage: (page) => set({ currentPage: page }),
  setSelectedPatientId: (id) => set({ selectedPatientId: id }),
  setSelectedDoctorId: (id) => set({ selectedDoctorId: id }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setLanguage: (lang) => set({ language: lang, dir: lang === 'ar' ? 'rtl' : 'ltr' }),
  // Auth actions
  login: (user) => set({ isAuthenticated: true, currentUser: user, loginPage: false }),
  logout: async () => {
    try {
      const currentUser = get().currentUser
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id, email: currentUser?.email }),
      })
    } catch {
      // ignore network errors on logout
    }
    set({ isAuthenticated: false, currentUser: null, loginPage: true })
  },
  setLoginPage: (v) => set({ loginPage: v }),
  // Dialog actions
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
