/**
 * BFF proxy utility - forwards requests from Next.js API routes to the Laravel backend.
 * Runs server-side only, handling Sanctum session management.
 */

const LARAVEL_API = process.env.LARAVEL_API_URL ?? 'http://localhost:8080/api/v1'
const LARAVEL_BASE = process.env.LARAVEL_API_URL?.replace('/api/v1', '') ?? 'http://localhost:8080'
const LARAVEL_FRONTEND_ORIGIN = process.env.LARAVEL_FRONTEND_ORIGIN ?? 'http://localhost:3000'
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || process.env.NODE_ENV === 'development'

interface ProxyOptions {
  method?: string
  body?: BodyInit | Record<string, unknown>
  headers?: Record<string, string>
  cookies?: string
  frontendOrigin?: string
}

export interface LaravelProxyResult {
  status: number
  data: unknown
  setCookies: string[]
}

function demoEnvelope<T>(data: T): LaravelProxyResult {
  return {
    status: 200,
    data: {
      success: true,
      data,
      error: null,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: 'demo',
      },
    },
    setCookies: [],
  }
}

const DEMO_PATIENTS = [
  { uuid: 'pat-1', medical_record_number: 'MRN-0001', name: 'Amal Hassan', name_ar: 'أمل حسن', national_id: '1100102030405', date_of_birth: '1993-04-12', gender: 'female', phone: '0500000001', email: 'amal.hassan@example.com', status: 'active' },
  { uuid: 'pat-2', medical_record_number: 'MRN-0002', name: 'Omar Khaled', name_ar: 'عمر خالد', national_id: '2200203040506', date_of_birth: '1980-11-03', gender: 'male', phone: '0500000002', email: 'omar.khaled@example.com', status: 'active' },
  { uuid: 'pat-3', medical_record_number: 'MRN-0003', name: 'Sarah Johnson', name_ar: null, national_id: null, date_of_birth: '1998-07-21', gender: 'female', phone: '0500000003', email: 'sarah.johnson@example.com', status: 'critical' },
]

const DEMO_DOCTORS = [
  { uuid: 'doc-1', employee_number: 'EMP-100', name: 'Dr. Sara Ali', name_ar: 'د. سارة علي', email: 'sara.ali@medcore.local', phone: '0501000001', specialty: 'Cardiology', department: 'Cardiology', status: 'available', consultation_fee: 250 },
  { uuid: 'doc-2', employee_number: 'EMP-200', name: 'Dr. Ahmed Noor', name_ar: 'د. أحمد نور', email: 'ahmed.noor@medcore.local', phone: '0501000002', specialty: 'Neurology', department: 'Neurology', status: 'available', consultation_fee: 300 },
]

const DEMO_APPOINTMENTS = [
  { uuid: 'apt-1', appointment_number: 'APT-0001', appointment_date: '2026-08-08', start_at: '09:00', end_at: '09:30', status: 'scheduled', type: 'consultation', patient: { uuid: 'pat-1', name: 'Amal Hassan', phone: '0500000001' }, doctor: { uuid: 'doc-1', name: 'Dr. Sara Ali', specialty: 'Cardiology' }, branch: { uuid: 'br-1', name: 'Main Branch' } },
  { uuid: 'apt-2', appointment_number: 'APT-0002', appointment_date: '2026-08-08', start_at: '10:00', end_at: '10:45', status: 'waiting', type: 'follow-up', patient: { uuid: 'pat-2', name: 'Omar Khaled', phone: '0500000002' }, doctor: { uuid: 'doc-2', name: 'Dr. Ahmed Noor', specialty: 'Neurology' }, branch: { uuid: 'br-1', name: 'Main Branch' } },
]

export function getDemoFallback(path: string, method: string = 'GET', body?: unknown): LaravelProxyResult {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const lowerPath = normalizedPath.toLowerCase()

  if (lowerPath.includes('/auth/me')) {
    return {
      status: 200,
      data: {
        success: true,
        data: {
          user: {
            uuid: 'demo-user',
            name: 'Demo Administrator',
            name_ar: 'مدير تجريبي',
            email: 'demo@medcore.local',
            phone: null,
            status: 'active',
            locale: 'en',
            timezone: 'UTC',
            last_login_at: null,
          },
          roles: ['admin'],
          companies: [{ uuid: 'demo-company', code: 'DEMO', name: 'Demo Company', name_ar: 'شركة تجريبية', status: 'active' }],
          active_company: { uuid: 'demo-company', code: 'DEMO', name: 'Demo Company', name_ar: 'شركة تجريبية', status: 'active' },
          branches: [{ uuid: 'demo-branch', code: 'MAIN', name: 'Demo Branch', name_ar: 'الفرع التجريبي', is_main: true, status: 'active' }],
          active_branch: { uuid: 'demo-branch', code: 'MAIN', name: 'Demo Branch', is_main: true },
          permissions: ['dashboard.view', 'patients.view', 'appointments.view', 'settings.view'],
        },
      },
      setCookies: [],
    }
  }

  if (lowerPath.includes('/auth/context') || lowerPath.includes('/auth/logout')) {
    return {
      status: 200,
      data: { success: true, data: { message: 'ok' } },
      setCookies: [],
    }
  }

  if (lowerPath.includes('/patients')) {
    if (method === 'POST' && normalizedPath === '/patients') {
      return demoEnvelope({ ...(body as Record<string, unknown>), uuid: 'pat-new' })
    }
    if (method === 'GET') {
      const singleMatch = normalizedPath.match(/^\/patients\/([^/]+)$/)
      if (singleMatch) {
        return demoEnvelope(DEMO_PATIENTS.find((p) => p.uuid === singleMatch[1]) ?? DEMO_PATIENTS[0])
      }
      if (normalizedPath === '/patients') {
        return demoEnvelope(DEMO_PATIENTS)
      }
      return demoEnvelope([])
    }
    return demoEnvelope({ success: true })
  }

  if (lowerPath.includes('/doctors')) {
    if (method === 'POST' && normalizedPath === '/doctors') {
      return demoEnvelope({ ...(body as Record<string, unknown>), uuid: 'doc-new' })
    }
    if (method === 'GET') {
      const singleMatch = normalizedPath.match(/^\/doctors\/([^/]+)$/)
      if (singleMatch) {
        return demoEnvelope(DEMO_DOCTORS.find((d) => d.uuid === singleMatch[1]) ?? DEMO_DOCTORS[0])
      }
      if (normalizedPath === '/doctors') {
        return demoEnvelope(DEMO_DOCTORS)
      }
      return demoEnvelope([])
    }
    return demoEnvelope({ success: true })
  }

  if (lowerPath.includes('/appointments')) {
    if (method === 'POST' && normalizedPath === '/appointments') {
      return demoEnvelope({ ...(body as Record<string, unknown>), uuid: 'apt-new' })
    }
    if (method === 'GET') {
      const singleMatch = normalizedPath.match(/^\/appointments\/([^/]+)$/)
      if (singleMatch) {
        return demoEnvelope(DEMO_APPOINTMENTS.find((a) => a.uuid === singleMatch[1]) ?? DEMO_APPOINTMENTS[0])
      }
      if (normalizedPath === '/appointments') {
        return demoEnvelope(DEMO_APPOINTMENTS)
      }
      return demoEnvelope([])
    }
    return demoEnvelope({ success: true })
  }

  if (lowerPath.includes('/laboratory/lab-tests')) {
    return { status: 200, data: [{ uuid: 'lab-1', name: 'CBC', status: 'completed' }], setCookies: [] }
  }

  if (lowerPath.includes('/inventory/warehouses')) {
    return { status: 200, data: [{ uuid: 'wh-1', name: 'Main Warehouse', status: 'active' }], setCookies: [] }
  }

  if (lowerPath.includes('/inventory/items')) {
    return { status: 200, data: [{ uuid: 'inv-1', name: 'Gloves', quantity: 50 }], setCookies: [] }
  }

  if (lowerPath.includes('/pharmacy/medications')) {
    return { status: 200, data: [{ uuid: 'med-1', name: 'Paracetamol', stock: 120 }], setCookies: [] }
  }

  if (lowerPath.includes('/billing')) {
    return { status: 200, data: [{ uuid: 'bill-1', patient_name: 'Amal Hassan', total: 250 }], setCookies: [] }
  }

  if (lowerPath.includes('/home/dashboard')) {
    return getHomeDashboardDemoFallback()
  }

  return { status: 200, data: { success: true, data: [] }, setCookies: [] }
}

function getHomeDashboardDemoFallback(): LaravelProxyResult {
  const minutesAgo = (n: number) => new Date(Date.now() - n * 60_000).toISOString()
  const hoursAgo = (n: number) => new Date(Date.now() - n * 3_600_000).toISOString()

  return {
    status: 200,
    data: {
      success: true,
      data: {
        kpis: {
          today_patients: 47,
          today_appointments: 52,
          today_revenue: 18450,
          outstanding_bills: 125800,
          bed_occupancy: 72,
          avg_wait_time: 14,
          insurance_claims: 34,
          lab_tests_today: 24,
          monthly_growth: 8.2,
        },
        kpi_trends: {
          today_patients: [38, 42, 35, 47, 40, 44, 47],
          today_appointments: [44, 48, 40, 52, 45, 49, 52],
          today_revenue: [15200, 16800, 14500, 17100, 16200, 17900, 18450],
          outstanding_bills: [128000, 126500, 127200, 125800, 126100, 125500, 125800],
          bed_occupancy: [72, 75, 71, 78, 76, 80, 72],
          lab_tests: [18, 22, 20, 24, 21, 26, 24],
          insurance_claims: [28, 30, 27, 32, 29, 31, 34],
          avg_wait_time: [16, 15, 17, 14, 15, 13, 14],
        },
        appointments: [
          { uuid: 'apt-demo-1', patient_uuid: 'pat-demo-1', patient_name: 'Sarah Johnson', patient_name_ar: null, doctor_name: 'Dr. Emily Carter', doctor_specialty: 'Cardiology', start_at: '09:00', duration_minutes: 30, status: 'scheduled', type: 'consultation' },
          { uuid: 'apt-demo-2', patient_uuid: 'pat-demo-2', patient_name: 'Ahmed Al-Rashid', patient_name_ar: null, doctor_name: 'Dr. Khalid Mansour', doctor_specialty: 'Orthopedics', start_at: '09:30', duration_minutes: 45, status: 'waiting', type: 'follow-up' },
          { uuid: 'apt-demo-3', patient_uuid: 'pat-demo-3', patient_name: 'James Wilson', patient_name_ar: null, doctor_name: 'Dr. Emily Carter', doctor_specialty: 'Cardiology', start_at: '10:00', duration_minutes: 60, status: 'in-progress', type: 'emergency' },
          { uuid: 'apt-demo-4', patient_uuid: 'pat-demo-4', patient_name: 'Fatima Hassan', patient_name_ar: null, doctor_name: 'Dr. Omar Nasser', doctor_specialty: 'Dermatology', start_at: '10:30', duration_minutes: 20, status: 'scheduled', type: 'consultation' },
          { uuid: 'apt-demo-5', patient_uuid: 'pat-demo-5', patient_name: 'Chen Wei', patient_name_ar: null, doctor_name: 'Dr. Lisa Park', doctor_specialty: 'Pediatrics', start_at: '11:00', duration_minutes: 30, status: 'completed', type: 'follow-up' },
        ],
        critical_patients: [
          { uuid: 'pat-demo-3', name: 'James Wilson', name_ar: null, room_label: 'ER-1' },
        ],
        staff_on_duty: {
          list: [
            { uuid: 'doc-demo-1', name: 'Dr. Emily Carter', name_ar: null, specialty: 'Cardiology', status: 'available' },
            { uuid: 'doc-demo-2', name: 'Dr. Khalid Mansour', name_ar: null, specialty: 'Orthopedics', status: 'busy' },
            { uuid: 'doc-demo-3', name: 'Dr. Lisa Park', name_ar: null, specialty: 'Pediatrics', status: 'available' },
            { uuid: 'doc-demo-4', name: 'Dr. Omar Nasser', name_ar: null, specialty: 'Dermatology', status: 'available' },
            { uuid: 'doc-demo-5', name: 'Dr. Raj Patel', name_ar: null, specialty: 'Neurology', status: 'available' },
            { uuid: 'doc-demo-6', name: 'Dr. Samir Haddad', name_ar: null, specialty: 'General', status: 'offline' },
          ],
          counts: { available: 4, busy: 1, offline: 1 },
        },
        weekly_revenue_expenses: [
          { day_key: 'mon', revenue: 4200, expenses: 2100 },
          { day_key: 'tue', revenue: 3800, expenses: 1950 },
          { day_key: 'wed', revenue: 5100, expenses: 2400 },
          { day_key: 'thu', revenue: 4500, expenses: 2200 },
          { day_key: 'fri', revenue: 3300, expenses: 1800 },
          { day_key: 'sat', revenue: 2200, expenses: 1200 },
          { day_key: 'sun', revenue: 2800, expenses: 1500 },
        ],
        monthly_revenue: [
          { month: '2025-08', revenue: 178000, expenses: 95000 },
          { month: '2025-09', revenue: 185000, expenses: 98000 },
          { month: '2025-10', revenue: 192000, expenses: 102000 },
          { month: '2025-11', revenue: 178000, expenses: 95000 },
          { month: '2025-12', revenue: 205000, expenses: 108000 },
          { month: '2026-01', revenue: 215000, expenses: 112000 },
          { month: '2026-02', revenue: 198000, expenses: 105000 },
          { month: '2026-03', revenue: 210000, expenses: 110000 },
          { month: '2026-04', revenue: 225000, expenses: 115000 },
          { month: '2026-05', revenue: 208000, expenses: 106000 },
          { month: '2026-06', revenue: 220000, expenses: 109000 },
          { month: '2026-07', revenue: 230000, expenses: 118000 },
        ],
        department_distribution: [
          { department: 'Cardiology', value: 320 },
          { department: 'Orthopedics', value: 250 },
          { department: 'Pediatrics', value: 410 },
          { department: 'Dermatology', value: 190 },
          { department: 'Neurology', value: 210 },
          { department: 'Emergency', value: 140 },
        ],
        bed_grid: [
          { uuid: 'bed-1', room_label: '101', status: 'occupied', patient_name: 'S. Johnson' },
          { uuid: 'bed-2', room_label: '102', status: 'occupied', patient_name: 'A. Al-Rashid' },
          { uuid: 'bed-3', room_label: 'A-1', status: 'occupied', patient_name: 'J. Wilson' },
          { uuid: 'bed-4', room_label: 'A-2', status: 'occupied', patient_name: 'F. Hassan' },
          { uuid: 'bed-5', room_label: 'A-3', status: 'occupied', patient_name: 'M. Garcia' },
          { uuid: 'bed-6', room_label: 'A-4', status: 'available', patient_name: null },
          { uuid: 'bed-7', room_label: 'B-1', status: 'occupied', patient_name: 'C. Wei' },
          { uuid: 'bed-8', room_label: 'B-2', status: 'available', patient_name: null },
          { uuid: 'bed-9', room_label: 'B-3', status: 'occupied', patient_name: 'M. Al-Farsi' },
          { uuid: 'bed-10', room_label: 'B-4', status: 'occupied', patient_name: 'O. Brown' },
          { uuid: 'bed-11', room_label: 'ICU1', status: 'occupied', patient_name: 'J. Wilson' },
          { uuid: 'bed-12', room_label: 'ICU2', status: 'available', patient_name: null },
          { uuid: 'bed-13', room_label: 'OR-1', status: 'maintenance', patient_name: null },
          { uuid: 'bed-14', room_label: 'OR-2', status: 'occupied', patient_name: 'S. Johnson' },
          { uuid: 'bed-15', room_label: 'R-1', status: 'available', patient_name: null },
          { uuid: 'bed-16', room_label: 'R-2', status: 'available', patient_name: null },
          { uuid: 'bed-17', room_label: 'ER-1', status: 'occupied', patient_name: 'J. Wilson' },
          { uuid: 'bed-18', room_label: 'ER-2', status: 'reserved', patient_name: null },
          { uuid: 'bed-19', room_label: '201', status: 'available', patient_name: null },
          { uuid: 'bed-20', room_label: '202', status: 'available', patient_name: null },
        ],
        alerts: [
          { kind: 'out_of_stock', severity: 'critical', item: 'Paracetamol 500mg', units: 0, months: null, date: null, created_at: minutesAgo(5) },
          { kind: 'critical_result', severity: 'critical', item: 'James Wilson', name: 'James Wilson', test: 'BNP', units: null, months: null, date: null, created_at: minutesAgo(12) },
          { kind: 'below_min', severity: 'warning', item: 'Ciprofloxacin 500mg', units: 15, months: null, date: null, created_at: hoursAgo(1) },
          { kind: 'expiring', severity: 'warning', item: 'Amoxicillin 250mg', units: null, months: 6, date: 'Feb 2027', created_at: hoursAgo(2) },
        ],
        live_activities: [
          { kind: 'appointment', name: 'Sarah Johnson', department: 'Cardiology', created_at: minutesAgo(2) },
          { kind: 'lab', name: 'Ahmed Al-Rashid', test: 'CBC', created_at: minutesAgo(5) },
          { kind: 'billing', name: 'Fatima Hassan', amount: 750, created_at: minutesAgo(8) },
          { kind: 'emergency', name: 'James Wilson', reason: 'Chest Pain', created_at: minutesAgo(12) },
          { kind: 'prescription', name: 'James Wilson', rx_id: 'RX-003', created_at: minutesAgo(15) },
          { kind: 'room', room: '102', created_at: minutesAgo(18) },
        ],
        weekly_visits: [
          { day_key: 'mon', patients: 42, emergency: 8 },
          { day_key: 'tue', patients: 38, emergency: 6 },
          { day_key: 'wed', patients: 51, emergency: 12 },
          { day_key: 'thu', patients: 45, emergency: 9 },
          { day_key: 'fri', patients: 33, emergency: 5 },
          { day_key: 'sat', patients: 22, emergency: 3 },
          { day_key: 'sun', patients: 28, emergency: 4 },
        ],
        demographics: { male: 45, female: 55, pediatric: 20, senior: 15, total: 100 },
        patient_flow: { checkin: 5, triage: 3, consultation: 8, lab: 4, treatment: 2, discharge: 6 },
        pending_tasks: { review_results: 3, pending_prescriptions: 5, today_pending: 2, maintenance: 1 },
        quick_stats: { active_users: 24, open_invoices: 18, pending_lab_orders: 9, maintenance_requests: 2 },
      },
    },
    setCookies: [],
  }
}

export async function proxyToLaravel(path: string, options: ProxyOptions = {}): Promise<LaravelProxyResult> {
  if (DEMO_MODE) {
    return getDemoFallback(path, options.method ?? 'GET', options.body)
  }

  const url = `${LARAVEL_API}${path}`
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Origin': options.frontendOrigin ?? LARAVEL_FRONTEND_ORIGIN,
    ...options.headers,
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  if (options.cookies) {
    headers['Cookie'] = options.cookies
  }

  const init: RequestInit = {
    method: options.method ?? 'GET',
    headers,
  }
  if (options.body !== undefined) {
    init.body = isFormData ? (options.body as FormData) : JSON.stringify(options.body)
  }

  try {
    const response = await fetch(url, init)
    const data = await response.json().catch(() => null)

    return {
      status: response.status,
      data,
      setCookies: response.headers.getSetCookie(),
    }
  } catch {
    if (DEMO_MODE) {
      return getDemoFallback(path, options.method ?? 'GET', options.body)
    }

    return {
      status: 500,
      data: { success: false, message: 'Backend unavailable' },
      setCookies: [],
    }
  }
}

export interface LaravelForward {
  cookies: string
  headers?: Record<string, string>
}

export function extractXsrfToken(cookieHeader: string): string {
  const match = /(?:^|;\s*)XSRF-TOKEN=([^;]+)/.exec(cookieHeader)
  if (match === null) {
    return ''
  }

  return decodeURIComponent(match[1] ?? '')
}

export function forwardLaravelAuth(request: Request): LaravelForward {
  const cookies = request.headers.get('cookie') ?? ''
  const xsrf = request.headers.get('x-xsrf-token') ?? extractXsrfToken(cookies)
  const headers: Record<string, string> = { Origin: frontendOrigin(request) }
  if (xsrf !== '') {
    headers['X-XSRF-TOKEN'] = xsrf
  }

  return { cookies, headers }
}

export function frontendOrigin(request: Request): string {
  const forwarded = request.headers.get('origin') ?? request.headers.get('referer')
  if (forwarded !== null) {
    const host = forwarded.replace(/^https?:\/\//, '').split('/')[0]
    return `http://${host}`
  }

  return new URL(request.url).origin
}

export function attachLaravelCookies(response: Response, setCookies: string[]): Response {
  for (const setCookie of setCookies) {
    response.headers.append('Set-Cookie', setCookie)
  }

  return response
}

export interface LaravelLoginResult {
  status: number
  data: unknown
  setCookies: string[]
}

export async function laravelCsrf(): Promise<{
  cookies: string
  headers: Record<string, string>
  setCookies: string[]
}> {
  const response = await fetch(`${LARAVEL_BASE}/sanctum/csrf-cookie`, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    cache: 'no-store',
  })
  const setCookies = response.headers.getSetCookie()
  const cookies = setCookies.map((cookie) => cookie.split(';')[0]).join('; ')

  return {
    cookies,
    headers: { 'X-XSRF-TOKEN': extractXsrfToken(cookies) },
    setCookies,
  }
}

export async function laravelLogin(email: string, password: string): Promise<LaravelLoginResult> {
  const csrf = await laravelCsrf()

  const result = await proxyToLaravel('/auth/login', {
    method: 'POST',
    body: { email, password },
    headers: csrf.headers,
    cookies: csrf.cookies,
  })

  return {
    status: result.status,
    data: result.data,
    setCookies: [...csrf.setCookies, ...result.setCookies],
  }
}
