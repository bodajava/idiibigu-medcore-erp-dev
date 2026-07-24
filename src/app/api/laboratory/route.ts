import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const labTests = await db.labTest.findMany({
      orderBy: { orderedDate: 'desc' },
      take: 50,
    })
    return NextResponse.json(labTests)
  } catch {
    return NextResponse.json([], { status: 200 })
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
    return NextResponse.json(labTest, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create lab test' }, { status: 500 })
  }
}
