import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch audit logs with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const userId = searchParams.get('userId')
    const action = searchParams.get('action')
    const entity = searchParams.get('entity')

    const where: Record<string, unknown> = {}
    if (userId) where.userId = userId
    if (action) where.action = action
    if (entity) where.entity = entity

    const skip = (page - 1) * limit

    const [logs, total] = await Promise.all([
      db.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              nameAr: true,
              email: true,
              role: true,
            },
          },
        },
      }),
      db.auditLog.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Fetch audit logs error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch audit logs', details: String(error) },
      { status: 500 }
    )
  }
}

// POST - Create audit log entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, action, entity, entityId, details, ip } = body

    if (!action || !entity) {
      return NextResponse.json(
        { error: 'action and entity are required' },
        { status: 400 }
      )
    }

    const log = await db.auditLog.create({
      data: {
        userId: userId || null,
        action,
        entity,
        entityId: entityId || null,
        details: details || null,
        ip: ip || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            nameAr: true,
            email: true,
            role: true,
          },
        },
      },
    })

    return NextResponse.json(
      { success: true, log },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create audit log error:', error)
    return NextResponse.json(
      { error: 'Failed to create audit log', details: String(error) },
      { status: 500 }
    )
  }
}
