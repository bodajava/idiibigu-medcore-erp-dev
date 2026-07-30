import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockLabTests } from '@/lib/mock-data'
import { logAudit, getClientIp } from '@/lib/audit'

export async function GET() {
  try {
    const labTests = await db.labTest.findMany({
      orderBy: { orderedDate: 'desc' },
      take: 50,
    })
    if (labTests.length === 0) {
      return NextResponse.json(mockLabTests)
    }
    return NextResponse.json(labTests)
  } catch {
    return NextResponse.json(mockLabTests)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const labTest = await db.labTest.create({
      data: {
        companyId: body.companyId || 'default',
        patientId: body.patientId,
        doctorId: body.doctorId,
        testName: body.testName,
        category: body.category,
        priority: body.priority || 'routine',
        orderedDate: body.orderedDate,
        status: body.status || 'ordered',
      },
    })
    await logAudit({
      userId: body.userId,
      action: 'create',
      entity: 'labTest',
      entityId: labTest.id,
      details: `Ordered ${body.testName} for patient ${body.patientId}`,
      ip: getClientIp(request),
    })
    return NextResponse.json(labTest, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create lab test' }, { status: 500 })
  }
}
