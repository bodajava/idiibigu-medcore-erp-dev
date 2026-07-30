import { NextRequest, NextResponse } from 'next/server'
import { proxyToLaravel } from '@/lib/laravel-proxy'

export async function GET() {
  const result = await proxyToLaravel('/appointments')
  return NextResponse.json(result.data, { status: result.status })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const cookies = request.headers.get('cookie') ?? ''
  const result = await proxyToLaravel('/appointments', {
    method: 'POST',
    body,
    cookies,
  })
  return NextResponse.json(result.data, { status: result.status })
}
