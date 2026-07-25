import { NextResponse } from 'next/server'

export async function POST() {
  try {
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
