import { NextResponse } from 'next/server'
import { logAudit, getClientIp } from '@/lib/audit'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    await logAudit({
      userId: body.userId,
      action: 'logout',
      entity: 'auth',
      details: body.email ? `${body.email} logged out` : 'User logged out',
      ip: getClientIp(request),
    })
    return NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Logout failed', details: String(error) },
      { status: 500 }
    )
  }
}
