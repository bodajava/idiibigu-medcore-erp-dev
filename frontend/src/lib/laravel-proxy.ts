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

function getDemoFallback(path: string, method: string = 'GET', body?: unknown): LaravelProxyResult {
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
    const patients = [
      { uuid: 'pat-1', full_name: 'Amal Hassan', phone: '0500000001', gender: 'female', age: 32, status: 'active' },
      { uuid: 'pat-2', full_name: 'Omar Khaled', phone: '0500000002', gender: 'male', age: 45, status: 'active' },
    ]

    return {
      status: 200,
      data: method === 'POST' && body ? { ...body, uuid: 'pat-new' } : patients,
      setCookies: [],
    }
  }

  if (lowerPath.includes('/doctors')) {
    const doctors = [
      { uuid: 'doc-1', full_name: 'Dr. Sara Ali', specialty: 'Cardiology', status: 'active' },
      { uuid: 'doc-2', full_name: 'Dr. Ahmed Noor', specialty: 'Neurology', status: 'active' },
    ]

    return { status: 200, data: method === 'POST' && body ? { ...body, uuid: 'doc-new' } : doctors, setCookies: [] }
  }

  if (lowerPath.includes('/appointments')) {
    return {
      status: 200,
      data: [
        { uuid: 'apt-1', patient_name: 'Amal Hassan', doctor_name: 'Dr. Sara Ali', date: '2026-08-08', status: 'scheduled' },
      ],
      setCookies: [],
    }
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

  return { status: 200, data: { success: true, data: [] }, setCookies: [] }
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
