/**
 * BFF proxy utility - forwards requests from Next.js API routes to the Laravel backend.
 * Runs server-side only, handling Sanctum session management.
 */

const LARAVEL_API = process.env.LARAVEL_API_URL ?? 'http://localhost:8000/api/v1'
const LARAVEL_BASE = process.env.LARAVEL_API_URL?.replace('/api/v1', '') ?? 'http://localhost:8000'

interface ProxyOptions {
  method?: string
  body?: Record<string, unknown>
  headers?: Record<string, string>
  cookies?: string
}

export async function proxyToLaravel(path: string, options: ProxyOptions = {}) {
  const url = `${LARAVEL_API}${path}`
  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (options.cookies) {
    headers['Cookie'] = options.cookies
  }

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const data = await response.json().catch(() => null)

  return {
    status: response.status,
    data,
    cookies: response.headers.get('set-cookie') ?? '',
  }
}

export async function sanctumCsrfCookie(): Promise<string> {
  const response = await fetch(`${LARAVEL_BASE}/sanctum/csrf-cookie`, {
    method: 'GET',
    credentials: 'include',
  })
  return response.headers.get('set-cookie') ?? ''
}
