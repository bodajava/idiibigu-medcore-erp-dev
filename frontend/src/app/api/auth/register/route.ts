import { NextRequest, NextResponse } from 'next/server'
import { attachLaravelCookies, laravelCsrf, proxyToLaravel } from '@/lib/laravel-proxy'

export async function POST(request: NextRequest) {
  const rawBody: unknown = await request.json().catch(() => null)
  const body: Record<string, unknown> =
    typeof rawBody === 'object' && rawBody !== null && !Array.isArray(rawBody)
      ? Object.fromEntries(Object.entries(rawBody))
      : {}
  const csrf = await laravelCsrf()
  const result = await proxyToLaravel('/auth/register', {
    method: 'POST',
    body,
    headers: csrf.headers,
    cookies: csrf.cookies,
  })

  return attachLaravelCookies(
    NextResponse.json(result.data, { status: result.status }),
    [...csrf.setCookies, ...result.setCookies],
  )
}
