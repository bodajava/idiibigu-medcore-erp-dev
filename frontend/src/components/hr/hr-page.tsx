'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  Users, UserCheck, UserX, Building2, Search, Plus, Mail, Phone,
  DollarSign, CalendarDays, MoreHorizontal, ArrowUpRight, ArrowDownRight,
  ChevronDown, ChevronUp, Star, Briefcase, Clock, GraduationCap,
  Award, TrendingUp, Heart, Plane, Baby, Shield, AlertTriangle,
  BookOpen, FileCheck, Coffee, Wifi, MapPin, Stethoscope
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Cell as PieCell
} from 'recharts'
import { mockEmployees } from '@/lib/mock-data'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface RecruitmentPosition {
  id: string
  title: string
  department: string
  type: string
  stages: { name: string; count: number }[]
  totalCandidates: number
  postedDays: number
}

interface OnLeaveEmployee {
  id: string
  name: string
  role: string
  leaveType: 'Sick' | 'Vacation' | 'Maternity' | 'Paternity'
  startDate: string
  returnDate: string
  daysRemaining: number
}

interface EnhancedEmployee {
  id: string
  name: string
  role: string
  department: string
  email: string
  phone: string
  status: 'active' | 'on-leave' | 'terminated'
  joinDate: string
  salary: number
  performance: number
  skills: string[]
  certifications: { name: string; expiry: string }[]
  isAnniversary: boolean
  workYears: number
}

interface PayrollDept {
  name: string
  amount: number
  color: string
}

interface TrainingSession {
  id: string
  title: string
  date: string
  attendees: number
  maxAttendees: number
  status: 'upcoming' | 'in-progress' | 'completed'
  instructor: string
}

interface ExpiringCert {
  id: string
  employeeName: string
  certName: string
  expiryDate: string
  daysLeft: number
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const stageNames = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired']

const recruitmentPositions: RecruitmentPosition[] = [
  {
    id: 'RP001', title: 'Senior Cardiologist', department: 'Cardiology', type: 'Full-time',
    stages: [{ name: 'Applied', count: 12 }, { name: 'Screening', count: 8 }, { name: 'Interview', count: 5 }, { name: 'Offer', count: 2 }, { name: 'Hired', count: 0 }],
    totalCandidates: 27, postedDays: 14
  },
  {
    id: 'RP002', title: 'ER Nurse', department: 'Emergency', type: 'Full-time',
    stages: [{ name: 'Applied', count: 18 }, { name: 'Screening', count: 10 }, { name: 'Interview', count: 6 }, { name: 'Offer', count: 3 }, { name: 'Hired', count: 1 }],
    totalCandidates: 38, postedDays: 21
  },
  {
    id: 'RP003', title: 'Lab Technician', department: 'Laboratory', type: 'Full-time',
    stages: [{ name: 'Applied', count: 9 }, { name: 'Screening', count: 5 }, { name: 'Interview', count: 3 }, { name: 'Offer', count: 1 }, { name: 'Hired', count: 0 }],
    totalCandidates: 18, postedDays: 10
  },
  {
    id: 'RP004', title: 'Pharmacist', department: 'Pharmacy', type: 'Part-time',
    stages: [{ name: 'Applied', count: 6 }, { name: 'Screening', count: 4 }, { name: 'Interview', count: 2 }, { name: 'Offer', count: 0 }, { name: 'Hired', count: 0 }],
    totalCandidates: 12, postedDays: 7
  },
  {
    id: 'RP005', title: 'Radiology Specialist', department: 'Radiology', type: 'Full-time',
    stages: [{ name: 'Applied', count: 15 }, { name: 'Screening', count: 9 }, { name: 'Interview', count: 4 }, { name: 'Offer', count: 1 }, { name: 'Hired', count: 1 }],
    totalCandidates: 30, postedDays: 28
  },
]

const onLeaveEmployees: OnLeaveEmployee[] = [
  { id: 'OL1', name: 'Tom Mitchell', role: 'Pharmacist', leaveType: 'Sick', startDate: '2025-01-10', returnDate: '2025-01-20', daysRemaining: 5 },
  { id: 'OL2', name: 'Lina Patel', role: 'Staff Nurse', leaveType: 'Vacation', startDate: '2025-01-06', returnDate: '2025-01-25', daysRemaining: 10 },
  { id: 'OL3', name: 'Fatima Al-Zahra', role: 'OB-GYN Specialist', leaveType: 'Maternity', startDate: '2024-12-01', returnDate: '2025-04-01', daysRemaining: 76 },
  { id: 'OL4', name: 'David Chen', role: 'IT Administrator', leaveType: 'Paternity', startDate: '2025-01-13', returnDate: '2025-01-28', daysRemaining: 13 },
]

const enhancedEmployees: EnhancedEmployee[] = [
  { id: 'E001', name: 'Nurse Rachel Kim', role: 'Head Nurse', department: 'Emergency', email: 'rachel.k@hospital.com', phone: '+1-555-0301', status: 'active', joinDate: '2019-03-15', salary: 5500, performance: 5, skills: ['Triage', 'Emergency Care', 'IV Therapy', 'Patient Assessment'], certifications: [{ name: 'BLS', expiry: '2025-11' }, { name: 'ACLS', expiry: '2026-03' }], isAnniversary: true, workYears: 6 },
  { id: 'E002', name: 'Dr. Emily Carter', role: 'Specialist', department: 'Cardiology', email: 'emily.c@hospital.com', phone: '+1-555-0201', status: 'active', joinDate: '2015-06-01', salary: 25000, performance: 5, skills: ['Echocardiography', 'Cardiac Catheterization', 'ECG Analysis', 'Heart Failure Mgmt'], certifications: [{ name: 'Board Certified Cardiologist', expiry: '2027-06' }], isAnniversary: true, workYears: 10 },
  { id: 'E003', name: 'Ahmed Ibrahim', role: 'Lab Technician', department: 'Laboratory', email: 'ahmed.i@hospital.com', phone: '+971-50-3456789', status: 'active', joinDate: '2021-01-10', salary: 4000, performance: 4, skills: ['CBC Analysis', 'Chemistry Panel', 'Microscopy', 'Sample Processing'], certifications: [{ name: 'MLT Certification', expiry: '2025-09' }], isAnniversary: false, workYears: 4 },
  { id: 'E004', name: 'Sara Li', role: 'Receptionist', department: 'Front Desk', email: 'sara.l@hospital.com', phone: '+86-139-2345-6789', status: 'active', joinDate: '2022-07-20', salary: 2800, performance: 4, skills: ['Scheduling', 'Medical Records', 'Insurance Verification', 'Customer Service'], certifications: [{ name: 'HIPAA Compliance', expiry: '2026-07' }], isAnniversary: false, workYears: 3 },
  { id: 'E005', name: 'Tom Mitchell', role: 'Pharmacist', department: 'Pharmacy', email: 'tom.m@hospital.com', phone: '+1-555-0305', status: 'on-leave', joinDate: '2020-02-14', salary: 6500, performance: 4, skills: ['Drug Dispensing', 'Medication Review', 'Pharmacokinetics', 'Patient Counseling'], certifications: [{ name: 'PharmD License', expiry: '2025-12' }], isAnniversary: true, workYears: 5 },
  { id: 'E006', name: 'Dr. Khalid Mansour', role: 'Specialist', department: 'Orthopedics', email: 'khalid.m@hospital.com', phone: '+971-50-2345678', status: 'active', joinDate: '2017-09-01', salary: 22000, performance: 5, skills: ['Joint Replacement', 'Arthroscopy', 'Fracture Management', 'Sports Medicine'], certifications: [{ name: 'Board Certified Orthopedist', expiry: '2026-09' }], isAnniversary: false, workYears: 7 },
  { id: 'E007', name: 'Maria Santos', role: 'Billing Clerk', department: 'Billing', email: 'maria.s@hospital.com', phone: '+34-612-456789', status: 'active', joinDate: '2021-11-01', salary: 3200, performance: 3, skills: ['Medical Coding', 'ICD-10', 'CPT Coding', 'Insurance Claims'], certifications: [{ name: 'CPC Certified', expiry: '2025-11' }], isAnniversary: false, workYears: 3 },
  { id: 'E008', name: 'Radiologist Dr. Kim', role: 'Radiologist', department: 'Radiology', email: 'kim.r@hospital.com', phone: '+82-10-1234-5678', status: 'active', joinDate: '2018-04-15', salary: 20000, performance: 4, skills: ['MRI Interpretation', 'CT Scan', 'Ultrasound', 'X-Ray Analysis'], certifications: [{ name: 'ABR Certified', expiry: '2026-04' }], isAnniversary: false, workYears: 7 },
]

const payrollData: PayrollDept[] = [
  { name: 'Cardiology', amount: 25000, color: '#038387' },
  { name: 'Orthopedics', amount: 22000, color: '#0a5e61' },
  { name: 'Radiology', amount: 20000, color: '#05a3a8' },
  { name: 'Pharmacy', amount: 6500, color: '#14b8a6' },
  { name: 'Emergency', amount: 5500, color: '#2dd4bf' },
  { name: 'Laboratory', amount: 4000, color: '#5eead4' },
  { name: 'Billing', amount: 3200, color: '#99f6e4' },
  { name: 'Front Desk', amount: 2800, color: '#b2f5ea' },
]

const attendanceData = [
  { name: 'Present', value: 85, color: '#22c55e' },
  { name: 'On Leave', value: 5, color: '#f59e0b' },
  { name: 'Absent', value: 2, color: '#ef4444' },
  { name: 'Remote', value: 8, color: '#3b82f6' },
]

const trainingSessions: TrainingSession[] = [
  { id: 'T001', title: 'BLS Renewal Training', date: '2025-01-22', attendees: 24, maxAttendees: 30, status: 'upcoming', instructor: 'Dr. Red Cross Certified' },
  { id: 'T002', title: 'HIPAA Compliance Update', date: '2025-01-25', attendees: 45, maxAttendees: 50, status: 'upcoming', instructor: 'Compliance Officer Sarah' },
  { id: 'T003', title: 'New EMR System Training', date: '2025-01-20', attendees: 18, maxAttendees: 20, status: 'in-progress', instructor: 'IT Lead Michael' },
]

const expiringCerts: ExpiringCert[] = [
  { id: 'EC001', employeeName: 'Ahmed Ibrahim', certName: 'MLT Certification', expiryDate: '2025-09-15', daysLeft: 243 },
  { id: 'EC002', employeeName: 'Maria Santos', certName: 'CPC Certified', expiryDate: '2025-11-01', daysLeft: 290 },
  { id: 'EC003', employeeName: 'Tom Mitchell', certName: 'PharmD License', expiryDate: '2025-12-10', daysLeft: 329 },
]

const recentTransactions = [
  { id: 'TX001', description: 'January Payroll - Cardiology', amount: 25000, date: '2025-01-15', type: 'salary' as const },
  { id: 'TX002', description: 'Overtime Bonus - Emergency', amount: 1200, date: '2025-01-14', type: 'bonus' as const },
  { id: 'TX003', description: 'Health Insurance Premium', amount: -8500, date: '2025-01-13', type: 'deduction' as const },
  { id: 'TX004', description: 'Training Reimbursement', amount: 450, date: '2025-01-12', type: 'reimbursement' as const },
  { id: 'TX005', description: 'Annual Bonus - Q4 2024', amount: 15000, date: '2025-01-10', type: 'bonus' as const },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getStatusBadge(status: string, isAr: boolean) {
  const map: Record<string, { label: string; color: string }> = {
    active: { label: isAr ? 'نشط' : 'Active', color: 'bg-emerald-500/10 text-emerald-600' },
    'on-leave': { label: isAr ? 'إجازة' : 'On Leave', color: 'bg-amber-500/10 text-amber-600' },
    terminated: { label: isAr ? 'منتهي' : 'Terminated', color: 'bg-rose-500/10 text-rose-600' },
  }
  return map[status] || map.active
}

function getLeaveTypeIcon(type: string) {
  switch (type) {
    case 'Sick': return <Heart className="w-3.5 h-3.5 text-rose-500" />
    case 'Vacation': return <Plane className="w-3.5 h-3.5 text-blue-500" />
    case 'Maternity': return <Baby className="w-3.5 h-3.5 text-pink-500" />
    case 'Paternity': return <Baby className="w-3.5 h-3.5 text-indigo-500" />
    default: return <Clock className="w-3.5 h-3.5 text-amber-500" />
  }
}

function getLeaveTypeColor(type: string) {
  switch (type) {
    case 'Sick': return 'bg-rose-500/10 text-rose-600'
    case 'Vacation': return 'bg-blue-500/10 text-blue-600'
    case 'Maternity': return 'bg-pink-500/10 text-pink-600'
    case 'Paternity': return 'bg-indigo-500/10 text-indigo-600'
    default: return 'bg-amber-500/10 text-amber-600'
  }
}

function getTrainingStatusStyle(status: string) {
  switch (status) {
    case 'upcoming': return 'bg-[#038387]/10 text-[#038387]'
    case 'in-progress': return 'bg-amber-500/10 text-amber-600'
    case 'completed': return 'bg-emerald-500/10 text-emerald-600'
    default: return 'bg-gray-500/10 text-gray-600'
  }
}

function getTransactionTypeColor(type: string) {
  switch (type) {
    case 'salary': return 'text-[#038387]'
    case 'bonus': return 'text-emerald-600'
    case 'deduction': return 'text-rose-600'
    case 'reimbursement': return 'text-violet-600'
    default: return 'text-muted-foreground'
  }
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3 h-3 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
        />
      ))}
    </div>
  )
}

// ─── Custom Tooltip for Charts ───────────────────────────────────────────────

function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) {
  if (active && payload && payload.length > 0 && payload[0]) {
    return (
      <div className="bg-background border rounded-lg px-3 py-2 shadow-lg text-xs">
        <p className="font-semibold mb-1">{label}</p>
        <p className="text-[#038387]">${payload[0].value.toLocaleString()}</p>
      </div>
    )
  }
  return null
}

function CustomPieTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { color: string } }> }) {
  if (active && payload && payload.length > 0 && payload[0]) {
    return (
      <div className="bg-background border rounded-lg px-3 py-2 shadow-lg text-xs">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
          <span className="font-medium">{payload[0].name}</span>
          <span className="text-muted-foreground">({payload[0].value}%)</span>
        </div>
      </div>
    )
  }
  return null
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function HRPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [deptFilter, setDeptFilter] = useState<string>('all')
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [selectedRecPosition, setSelectedRecPosition] = useState<string | null>(null)

  const employees = enhancedEmployees
  const totalEmployees = employees.length
  const activeEmployees = employees.filter(e => e.status === 'active').length
  const onLeaveCount = employees.filter(e => e.status === 'on-leave').length
  const departments = ['all', ...new Set(employees.map(e => e.department))]

  const totalMonthlyPayroll = payrollData.reduce((sum, d) => sum + d.amount, 0)
  const totalOvertimeHours = 142
  const benefitsEnrolled = 7
  const totalBenefits = 8

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.department.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || e.status === statusFilter
      const matchesDept = deptFilter === 'all' || e.department === deptFilter
      return matchesSearch && matchesStatus && matchesDept
    })
  }, [searchQuery, statusFilter, deptFilter, employees])

  const totalCandidatesAll = recruitmentPositions.reduce(
    (sum, pos) => sum + pos.totalCandidates, 0
  )
  const stageTotals = stageNames.map((stage) => {
    const count = recruitmentPositions.reduce(
      (sum, pos) => sum + (pos.stages.find(s => s.name === stage)?.count || 0), 0
    )
    return { name: stage, count }
  })

  const deptColors = ['#038387', '#0a5e61', '#05a3a8', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4', '#b2f5ea']

  const kpiCards = [
    { label: isAr ? 'إجمالي الموظفين' : 'Total Employees', value: totalEmployees, icon: Users, color: 'text-[#038387]', bg: 'bg-[#038387]/10', change: '+2', up: true },
    { label: isAr ? 'موظفون نشطون' : 'Active', value: activeEmployees, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-500/10', change: `${Math.round((activeEmployees / totalEmployees) * 100)}%`, up: true },
    { label: isAr ? 'في إجازة' : 'On Leave', value: onLeaveCount, icon: UserX, color: 'text-amber-600', bg: 'bg-amber-500/10', change: '-1', up: false },
    { label: isAr ? 'الأقسام' : 'Departments', value: departments.length - 1, icon: Building2, color: 'text-violet-600', bg: 'bg-violet-500/10', change: '', up: true },
  ]

  const selectedPosition = recruitmentPositions.find(p => p.id === selectedRecPosition)

  const scheduleData = [
    { name: 'Dr. Sarah Johnson', role: isAr ? 'طبيب أطفال' : 'Pediatrician', shifts: ['morning', 'morning', 'afternoon', 'morning', 'morning', null, null] },
    { name: 'Dr. Ahmed Al-Rashid', role: isAr ? 'جراح قلب' : 'Cardiologist', shifts: ['morning', 'afternoon', 'morning', 'afternoon', null, null, 'morning'] },
    { name: 'Nurse Emily Chen', role: isAr ? 'ممرضة' : 'RN', shifts: ['night', 'night', null, null, 'morning', 'morning', 'afternoon'] },
    { name: 'Dr. Maria Garcia', role: isAr ? 'طبيبة جلدية' : 'Dermatologist', shifts: ['afternoon', 'morning', 'morning', 'afternoon', 'morning', null, null] },
    { name: 'Dr. James Wilson', role: isAr ? 'طبيب طوارئ' : 'ER Physician', shifts: ['night', null, 'night', 'night', null, 'morning', 'afternoon'] },
    { name: 'Nurse Fatima Hassan', role: isAr ? 'ممرضة مخبر' : 'Lab Nurse', shifts: ['morning', 'morning', 'afternoon', 'morning', 'morning', 'afternoon', null] },
    { name: 'Dr. Li Wei', role: isAr ? 'طبيب أعصاب' : 'Neurologist', shifts: ['morning', null, 'afternoon', 'morning', 'afternoon', null, 'morning'] },
    { name: 'Nurse Omar Al-Farsi', role: isAr ? 'ممرضة عناية مركزة' : 'ICU Nurse', shifts: ['night', 'night', 'night', null, null, 'morning', 'morning'] },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'إدارة الموارد البشرية' : 'Human Resources'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'إدارة الموظفين والأقسام والرواتب' : 'Employee management, departments, and payroll'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button size="sm" variant="outline">
            <FileCheck className="w-4 h-4 me-2" />
            {isAr ? 'تقارير' : 'Reports'}
          </Button>
          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
            <Plus className="w-4 h-4 me-2" />
            {isAr ? 'إضافة موظف' : 'Add Employee'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="medical-card cursor-pointer hover:border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">{kpi.label}</p>
                      <p className="text-3xl font-extrabold tracking-tight">{kpi.value}</p>
                      {kpi.change && (
                        <div className="flex items-center gap-1">
                          {kpi.up ? (
                            <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-rose-500" />
                          )}
                          <span className={`text-xs font-medium ${kpi.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {kpi.change}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* ═══ Recruitment Pipeline + Who's Out ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recruitment Pipeline */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#038387]" />
                  {isAr ? 'خط التوظيف' : 'Recruitment Pipeline'}
                </CardTitle>
                <CardDescription className="text-xs mt-1">
                  {isAr ? `${recruitmentPositions.length} وظائف مفتوحة · ${totalCandidatesAll} متقدم` : `${recruitmentPositions.length} open positions · ${totalCandidatesAll} candidates`}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs bg-[#038387]/10 text-[#038387]">
                {isAr ? 'مفتوح' : 'Open'}: {recruitmentPositions.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {/* Pipeline Funnel Stages */}
            <div className="flex items-center gap-1 mb-5">
              {stageTotals.map((stage, idx) => {
                const percentage = totalCandidatesAll > 0 ? Math.round((stage.count / totalCandidatesAll) * 100) : 0
                return (
                  <motion.div
                    key={stage.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.08 }}
                    className="flex-1 relative"
                  >
                    <div
                      className="rounded-lg p-2.5 text-center cursor-pointer transition-all hover:shadow-md"
                      style={{
                        backgroundColor: `${deptColors[idx]}${15 + idx * 3}`,
                        border: `1px solid ${deptColors[idx]}30`
                      }}
                    >
                      <p className="text-[10px] font-medium text-muted-foreground mb-1">{stage.name}</p>
                      <p className="text-lg font-extrabold" style={{ color: deptColors[idx] }}>{stage.count}</p>
                      <p className="text-[10px] text-muted-foreground">{percentage}%</p>
                    </div>
                    {idx < stageTotals.length - 1 && (
                      <div className="absolute top-1/2 -right-1 -translate-y-1/2 text-muted-foreground/40 z-10">
                        <ChevronDown className="w-3 h-3 rotate-[270deg]" />
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>

            {/* Open Position Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[260px] overflow-y-auto pr-1">
              {recruitmentPositions.map((pos, idx) => {
                const latestStage = pos.stages.filter(s => s.count > 0).pop()
                const maxCount = Math.max(...pos.stages.map(s => s.count))
                const isSelected = selectedRecPosition === pos.id
                return (
                  <motion.div
                    key={pos.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    onClick={() => setSelectedRecPosition(isSelected ? null : pos.id)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                      isSelected ? 'border-[#038387] bg-[#038387]/5' : 'hover:bg-muted/30'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{pos.title}</p>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Building2 className="w-2.5 h-2.5" />
                          {pos.department} · {pos.type}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-[9px] px-1.5 py-0 shrink-0 ms-2 bg-[#038387]/10 text-[#038387]">
                        {pos.postedDays}d {isAr ? 'ago' : ''}
                        {!isAr && `ago`}
                      </Badge>
                    </div>
                    {/* Mini stage bars */}
                    <div className="flex items-end gap-1 h-6 mb-1.5">
                      {pos.stages.map((stage, sIdx) => (
                        <div
                          key={stage.name}
                          className="flex-1 rounded-sm transition-all"
                          style={{
                            height: maxCount > 0 ? `${(stage.count / maxCount) * 100}%` : '0%',
                            minHeight: stage.count > 0 ? '3px' : '0',
                            backgroundColor: deptColors[sIdx],
                            opacity: 0.6 + (sIdx * 0.08),
                          }}
                          title={`${stage.name}: ${stage.count}`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] text-muted-foreground">
                        {pos.totalCandidates} {isAr ? 'متقدم' : 'candidates'}
                      </p>
                      {latestStage && (
                        <p className="text-[10px] font-medium text-[#038387]">
                          {isAr ? 'أحدث مرحلة' : 'Latest'}: {latestStage.name}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Selected Position Detail */}
            <AnimatePresence>
              {selectedPosition && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <Separator className="my-3" />
                  <div className="p-3 rounded-lg bg-muted/30 border">
                    <p className="text-sm font-semibold mb-2">{selectedPosition.title} — {isAr ? 'تفاصيل' : 'Stage Breakdown'}</p>
                    <div className="flex items-center gap-3">
                      {selectedPosition.stages.map((stage, idx) => {
                        const pct = selectedPosition.totalCandidates > 0
                          ? Math.round((stage.count / selectedPosition.totalCandidates) * 100)
                          : 0
                        return (
                          <div key={stage.name} className="flex-1 text-center">
                            <div
                              className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-xs font-bold text-white"
                              style={{ backgroundColor: deptColors[idx] }}
                            >
                              {stage.count}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">{stage.name}</p>
                            <p className="text-[10px] font-semibold">{pct}%</p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Who's Out Widget */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <UserX className="w-4 h-4 text-amber-500" />
              {isAr ? "من في إجازة" : "Who's Out"}
            </CardTitle>
            <CardDescription className="text-xs">{isAr ? 'الموظفون الحاليون في إجازة' : 'Currently on leave'}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {onLeaveEmployees.map((emp, idx) => (
                <motion.div
                  key={emp.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="flex items-center gap-3 p-2.5 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <Avatar className="w-9 h-9 shrink-0">
                    <AvatarFallback className="bg-amber-500/10 text-amber-600 text-xs font-bold">
                      {emp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium truncate">{emp.name}</p>
                      {getLeaveTypeIcon(emp.leaveType)}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="secondary" className={`text-[9px] px-1.5 py-0 ${getLeaveTypeColor(emp.leaveType)}`}>
                        {emp.leaveType}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground">
                        {isAr ? 'يعود' : 'Returns'}: {emp.returnDate}
                      </p>
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <p className={`text-sm font-bold ${emp.daysRemaining <= 7 ? 'text-rose-500' : emp.daysRemaining <= 14 ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {emp.daysRemaining}d
                    </p>
                    <p className="text-[9px] text-muted-foreground">{isAr ? 'متبقي' : 'left'}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <Button variant="ghost" size="sm" className="w-full mt-3 text-xs text-muted-foreground">
              {isAr ? 'عرض جميع الإجازات' : 'View all leaves'} →
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ═══ Payroll Summary + Attendance Overview ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payroll Summary */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[#038387]" />
                  {isAr ? 'ملخص الرواتب' : 'Payroll Summary'}
                </CardTitle>
                <CardDescription className="text-xs">{isAr ? 'يناير 2025' : 'January 2025'}</CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs">${totalMonthlyPayroll.toLocaleString()}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {/* Payroll KPIs */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="p-3 rounded-lg bg-[#038387]/5 border border-[#038387]/10">
                <p className="text-[10px] text-muted-foreground font-medium">{isAr ? 'إجمالي الرواتب الشهرية' : 'Monthly Payroll'}</p>
                <p className="text-lg font-extrabold text-[#038387]">${totalMonthlyPayroll.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                <p className="text-[10px] text-muted-foreground font-medium">{isAr ? 'ساعات إضافية هذا الشهر' : 'Overtime Hours'}</p>
                <p className="text-lg font-extrabold text-amber-600">{totalOvertimeHours}h</p>
              </div>
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                <p className="text-[10px] text-muted-foreground font-medium">{isAr ? 'تسجيل المنافع' : 'Benefits Enrolled'}</p>
                <p className="text-lg font-extrabold text-emerald-600">{benefitsEnrolled}/{totalBenefits}</p>
                <Progress value={(benefitsEnrolled / totalBenefits) * 100} className="h-1 mt-1" />
              </div>
            </div>

            {/* Department Payroll Chart */}
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={payrollData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} className="text-muted-foreground" />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} className="text-muted-foreground" />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="amount" name={isAr ? 'الراتب' : 'Salary'} radius={[0, 4, 4, 0]}>
                    {payrollData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Recent Transactions */}
            <Separator className="my-3" />
            <p className="text-xs font-semibold mb-2">{isAr ? 'المعاملات الأخيرة' : 'Recent Transactions'}</p>
            <div className="space-y-2 max-h-[140px] overflow-y-auto">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      tx.type === 'salary' ? 'bg-[#038387]/10' :
                      tx.type === 'bonus' ? 'bg-emerald-500/10' :
                      tx.type === 'deduction' ? 'bg-rose-500/10' :
                      'bg-violet-500/10'
                    }`}>
                      {tx.type === 'salary' ? <DollarSign className="w-3 h-3 text-[#038387]" /> :
                       tx.type === 'bonus' ? <TrendingUp className="w-3 h-3 text-emerald-500" /> :
                       tx.type === 'deduction' ? <ArrowDownRight className="w-3 h-3 text-rose-500" /> :
                       <ArrowUpRight className="w-3 h-3 text-violet-500" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{tx.description}</p>
                      <p className="text-[10px] text-muted-foreground">{tx.date}</p>
                    </div>
                  </div>
                  <p className={`text-sm font-semibold shrink-0 ms-2 ${getTransactionTypeColor(tx.type)}`}>
                    {tx.amount > 0 ? '+' : ''}${tx.amount.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attendance Overview */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#038387]" />
                {isAr ? 'نظرة عامة على الحضور' : 'Attendance Overview'}
              </CardTitle>
              <CardDescription className="text-xs">{isAr ? 'حضور اليوم' : "Today's attendance"}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center mb-4">
                <div className="relative w-[160px] h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={attendanceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {attendanceData.map((entry, index) => (
                          <PieCell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-2xl font-extrabold">{totalEmployees}</p>
                    <p className="text-[10px] text-muted-foreground">{isAr ? 'إجمالي' : 'Total'}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {attendanceData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground">{item.name}</p>
                      <p className="text-sm font-semibold">{item.value}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Attendance Stats */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <UserCheck className="w-4 h-4 text-emerald-500" />
                    </div>
                    <span className="text-xs font-medium">{isAr ? 'حاضرون' : 'Present'}</span>
                  </div>
                  <span className="text-sm font-bold text-emerald-600">{Math.round(totalEmployees * 85 / 100)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Wifi className="w-4 h-4 text-blue-500" />
                    </div>
                    <span className="text-xs font-medium">{isAr ? 'عن بعد' : 'Remote'}</span>
                  </div>
                  <span className="text-sm font-bold text-blue-600">{Math.round(totalEmployees * 8 / 100)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <Coffee className="w-4 h-4 text-amber-500" />
                    </div>
                    <span className="text-xs font-medium">{isAr ? 'في إجازة' : 'On Leave'}</span>
                  </div>
                  <span className="text-sm font-bold text-amber-600">{Math.round(totalEmployees * 5 / 100)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-rose-500" />
                    </div>
                    <span className="text-xs font-medium">{isAr ? 'غائبون' : 'Absent'}</span>
                  </div>
                  <span className="text-sm font-bold text-rose-600">{Math.round(totalEmployees * 2 / 100)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ═══ Training & Certifications ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Training Sessions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#038387]" />
              {isAr ? 'التدريبات القادمة' : 'Upcoming Trainings'}
            </CardTitle>
            <CardDescription className="text-xs">{isAr ? 'جلسات التدريب المجدولة' : 'Scheduled training sessions'}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {trainingSessions.map((training, idx) => (
                <motion.div
                  key={training.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="p-3 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{training.title}</p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Stethoscope className="w-2.5 h-2.5" />
                        {training.instructor}
                      </p>
                    </div>
                    <Badge variant="secondary" className={`text-[9px] px-1.5 py-0 ms-2 shrink-0 ${getTrainingStatusStyle(training.status)}`}>
                      {training.status === 'upcoming' ? (isAr ? 'قادم' : 'Upcoming') :
                       training.status === 'in-progress' ? (isAr ? 'جاري' : 'In Progress') :
                       (isAr ? 'مكتمل' : 'Completed')}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <CalendarDays className="w-3 h-3" />
                        {training.date}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {training.attendees}/{training.maxAttendees}
                      </div>
                    </div>
                    <div className="w-16">
                      <Progress value={(training.attendees / training.maxAttendees) * 100} className="h-1.5" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Expiring Certifications */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-500" />
              {isAr ? 'شهادات تنتهي قريباً' : 'Expiring Certifications'}
            </CardTitle>
            <CardDescription className="text-xs">{isAr ? 'تحتاج إلى التجديد' : 'Needs renewal soon'}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expiringCerts.map((cert, idx) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="p-3 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        cert.daysLeft <= 200 ? 'bg-rose-500/10' : cert.daysLeft <= 300 ? 'bg-amber-500/10' : 'bg-emerald-500/10'
                      }`}>
                        <Award className={`w-4 h-4 ${
                          cert.daysLeft <= 200 ? 'text-rose-500' : cert.daysLeft <= 300 ? 'text-amber-500' : 'text-emerald-500'
                        }`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{cert.certName}</p>
                        <p className="text-[10px] text-muted-foreground">{cert.employeeName}</p>
                      </div>
                    </div>
                    <div className="text-end shrink-0 ms-2">
                      <p className={`text-sm font-bold ${
                        cert.daysLeft <= 200 ? 'text-rose-500' : cert.daysLeft <= 300 ? 'text-amber-500' : 'text-emerald-500'
                      }`}>
                        {cert.daysLeft}d
                      </p>
                      <p className="text-[9px] text-muted-foreground">{cert.expiryDate}</p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Progress
                      value={Math.max(0, Math.min(100, 100 - (cert.daysLeft / 365) * 100))}
                      className="h-1.5"
                    />
                    <p className="text-[9px] text-muted-foreground mt-1">
                      {isAr ? 'ينتهي في' : 'Expires in'} {cert.daysLeft} {isAr ? 'يوم' : 'days'}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ═══ Employee Directory ═══ */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold">{isAr ? 'دليل الموظفين' : 'Employee Directory'}</CardTitle>
              <CardDescription className="text-xs mt-1">
                {isAr ? `${filteredEmployees.length} من ${totalEmployees} موظف` : `${filteredEmployees.length} of ${totalEmployees} employees`}
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-xs">{filteredEmployees.length} {isAr ? 'موظف' : 'employees'}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search & Filters */}
          <div className="space-y-3 mb-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={isAr ? 'بحث عن موظف...' : 'Search employees...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="ps-9 h-9 text-sm"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {['all', 'active', 'on-leave'].map((status) => (
                  <Button
                    key={status}
                    variant={statusFilter === status ? 'default' : 'outline'}
                    size="sm"
                    className={`h-8 text-xs ${statusFilter === status ? 'bg-[#038387] text-white hover:bg-[#038387]/90' : ''}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {isAr ? (status === 'all' ? 'الكل' : status === 'active' ? 'نشط' : 'إجازة') : status === 'on-leave' ? 'On Leave' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Department filter tabs with animated underline */}
            <div className="relative">
              <div className="flex items-center gap-1 overflow-x-auto pb-0">
                {departments.map((dept) => (
                  <button
                    key={dept}
                    onClick={() => setDeptFilter(dept)}
                    className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors rounded-md ${
                      deptFilter === dept
                        ? 'text-[#038387] bg-[#038387]/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                  >
                    {dept === 'all' ? (isAr ? 'جميع الأقسام' : 'All Departments') : dept}
                  </button>
                ))}
              </div>
              <div className="h-[2px] bg-muted rounded-full mt-1" />
            </div>
          </div>

          {/* Employee Table */}
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-start text-xs font-medium text-muted-foreground pb-3 w-8"></th>
                  <th className="text-start text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الموظف' : 'Employee'}</th>
                  <th className="text-start text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الدور' : 'Role'}</th>
                  <th className="text-start text-xs font-medium text-muted-foreground pb-3">{isAr ? 'القسم' : 'Department'}</th>
                  <th className="text-start text-xs font-medium text-muted-foreground pb-3 hidden md:table-cell">{isAr ? 'الأداء' : 'Rating'}</th>
                  <th className="text-start text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="text-start text-xs font-medium text-muted-foreground pb-3 hidden md:table-cell">{isAr ? 'تاريخ الانضمام' : 'Join Date'}</th>
                  <th className="text-end text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الراتب' : 'Salary'}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredEmployees.map((emp) => {
                  const statusInfo = getStatusBadge(emp.status, isAr)
                  const isExpanded = expandedRow === emp.id
                  return (
                    <motion.tr
                      key={emp.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      {/* Expand Button */}
                      <td className="py-3 pe-1">
                        <button
                          onClick={() => setExpandedRow(isExpanded ? null : emp.id)}
                          className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-muted transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                          )}
                        </button>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-8 h-8 rounded-full bg-[#038387]/10 flex items-center justify-center shrink-0">
                              <span className="text-xs font-bold text-[#038387]">{emp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                            </div>
                            {emp.isAnniversary && (
                              <div className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 flex items-center justify-center border-2 border-background">
                                <Award className="w-2 h-2 text-white" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-medium truncate">{emp.name}</p>
                              {emp.isAnniversary && (
                                <Badge variant="secondary" className="text-[8px] px-1 py-0 bg-amber-500/10 text-amber-600 shrink-0">
                                  {emp.workYears}Y
                                </Badge>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Mail className="w-2.5 h-2.5" />
                              {emp.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-sm">{emp.role}</td>
                      <td className="py-3 text-sm text-muted-foreground">{emp.department}</td>
                      <td className="py-3 hidden md:table-cell">
                        <StarRating rating={emp.performance} />
                      </td>
                      <td className="py-3 font-semibold text-xs">
                        {statusInfo && (
                          <Badge variant="secondary" className={`text-[10px] px-2 py-0.5 ${statusInfo.color}`}>
                            {statusInfo.label}
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 hidden md:table-cell text-sm text-muted-foreground">{emp.joinDate}</td>
                      <td className="py-3 text-sm font-medium text-end">${emp.salary.toLocaleString()}</td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Expanded Employee Details */}
          <AnimatePresence>
            {expandedRow && (
              <motion.div
                key={`detail-${expandedRow}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                {(() => {
                  const emp = enhancedEmployees.find(e => e.id === expandedRow)
                  if (!emp) return null
                  return (
                    <div className="border rounded-lg p-4 mt-2 bg-muted/20">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Contact Info */}
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {isAr ? 'معلومات الاتصال' : 'Contact Info'}
                          </p>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs">
                              <Mail className="w-3 h-3 text-muted-foreground shrink-0" />
                              <span>{emp.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <Phone className="w-3 h-3 text-muted-foreground shrink-0" />
                              <span>{emp.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                              <span className="text-muted-foreground">{emp.department} Department</span>
                            </div>
                          </div>
                        </div>
                        {/* Skills */}
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {isAr ? 'المهارات' : 'Skills'}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {emp.skills.map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-[10px] px-2 py-0.5 bg-[#038387]/10 text-[#038387]">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        {/* Certifications */}
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            {isAr ? 'الشهادات' : 'Certifications'}
                          </p>
                          <div className="space-y-1.5">
                            {emp.certifications.map((cert) => (
                              <div key={cert.name} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-1.5">
                                  <Shield className="w-3 h-3 text-[#038387] shrink-0" />
                                  <span className="font-medium">{cert.name}</span>
                                </div>
                                <span className="text-muted-foreground text-[10px]">{isAr ? 'تنتهي' : 'Exp'}: {cert.expiry}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })()}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Weekly Staff Schedule */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#038387]" />
                {isAr ? 'جدول الموظفين الأسبوعي' : 'Weekly Staff Schedule'}
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {isAr ? 'عرض وتعديل المناوبات الأسبوعية' : 'View and manage weekly shift assignments'}
              </CardDescription>
            </div>
            <Button size="sm" className="h-8 text-xs gap-1.5 bg-[#038387] hover:bg-[#038387]/90">
              <Plus className="w-3.5 h-3.5" />
              {isAr ? 'إضافة مناوبة' : 'Add Shift'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Schedule Header */}
              <div className="grid grid-cols-8 border-b bg-muted/30">
                <div className="p-2.5 text-xs font-semibold text-muted-foreground border-r">
                  {isAr ? 'الموظف' : 'Staff'}
                </div>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <div key={day} className="p-2.5 text-xs font-semibold text-muted-foreground text-center">
                    {day}
                  </div>
                ))}
              </div>
              {/* Schedule Rows */}
              {scheduleData.map((staff, idx) => (
                <motion.div
                  key={staff.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="grid grid-cols-8 border-b last:border-0 hover:bg-muted/20 transition-colors"
                >
                  <div className="p-2.5 flex items-center gap-2 border-r">
                    <div className="w-7 h-7 rounded-full bg-[#038387]/10 flex items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-[#038387]">{staff.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{staff.name}</p>
                      <p className="text-[10px] text-muted-foreground">{staff.role}</p>
                    </div>
                  </div>
                  {staff.shifts.map((shift, dayIdx) => (
                    <div key={dayIdx} className="p-2 text-center">
                      {shift ? (
                        <Badge 
                          className={`text-[9px] px-1.5 py-0 h-5 border-0 ${
                            shift === 'morning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                            shift === 'afternoon' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                            shift === 'night' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' :
                            'bg-gray-100 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400'
                          }`}
                        >
                          {shift === 'morning' ? (isAr ? 'صباحي' : 'AM') :
                           shift === 'afternoon' ? (isAr ? 'مسائي' : 'PM') :
                           shift === 'night' ? (isAr ? 'ليلي' : 'Night') :
                           (isAr ? 'إجازة' : 'Off')}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground/30 text-xs">—</span>
                      )}
                    </div>
                  ))}
                </motion.div>
              ))}
            </div>
          </div>
          {/* Legend */}
          <div className="flex items-center gap-4 px-4 py-3 border-t bg-muted/20 text-xs text-muted-foreground">
            <span className="font-medium">{isAr ? 'دليل المناوبات:' : 'Shift Legend:'}</span>
            <span className="flex items-center gap-1"><Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[9px] border-0 h-4 px-1.5">AM</Badge> {isAr ? 'صباحي' : 'Morning'}</span>
            <span className="flex items-center gap-1"><Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-[9px] border-0 h-4 px-1.5">PM</Badge> {isAr ? 'مسائي' : 'Afternoon'}</span>
            <span className="flex items-center gap-1"><Badge className="bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 text-[9px] border-0 h-4 px-1.5">Night</Badge> {isAr ? 'ليلي' : 'Night'}</span>
            <span className="flex items-center gap-1"><Badge className="bg-gray-100 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400 text-[9px] border-0 h-4 px-1.5">Off</Badge> {isAr ? 'إجازة' : 'Day Off'}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
