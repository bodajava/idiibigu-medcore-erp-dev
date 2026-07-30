import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { logAudit, getClientIp } from '@/lib/audit'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        roleObj: true,
      },
    })

    if (!user || user.password !== password) {
      await logAudit({
        action: 'login_failed',
        entity: 'auth',
        details: `Failed login attempt for ${email}`,
        ip: getClientIp(request),
      })
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    if (user.status !== 'active') {
      await logAudit({
        userId: user.id,
        action: 'login_blocked',
        entity: 'auth',
        details: `Login blocked for inactive account ${email}`,
        ip: getClientIp(request),
      })
      return NextResponse.json(
        { error: 'Account is inactive. Please contact an administrator.' },
        { status: 403 }
      )
    }

    // Update last login timestamp
    await db.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    })

    // Return user without password
    const { password: _, ...userWithoutPassword } = user

    await logAudit({
      userId: user.id,
      action: 'login',
      entity: 'auth',
      details: `${user.email} logged in`,
      ip: getClientIp(request),
    })

    return NextResponse.json({
      success: true,
      user: userWithoutPassword,
      message: 'Login successful',
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Login failed', details: String(error) },
      { status: 500 }
    )
  }
}
