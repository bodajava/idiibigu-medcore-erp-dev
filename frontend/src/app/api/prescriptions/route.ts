import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockPrescriptions } from '@/lib/mock-data'
import { logAudit, getClientIp } from '@/lib/audit'

export async function GET() {
  try {
    const prescriptions = await db.prescription.findMany({
      orderBy: { date: 'desc' },
      take: 50,
    })
    if (prescriptions.length === 0) {
      return NextResponse.json(mockPrescriptions)
    }
    return NextResponse.json(prescriptions)
  } catch {
    return NextResponse.json(mockPrescriptions)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const prescription = await db.prescription.create({
      data: {
        companyId: body.companyId || 'default',
        patientId: body.patientId,
        doctorId: body.doctorId,
        date: body.date,
        medications: JSON.stringify(body.medications || []),
        notes: body.notes,
        status: body.status || 'active',
      },
    })
    await logAudit({
      userId: body.userId,
      action: 'create',
      entity: 'prescription',
      entityId: prescription.id,
      details: `Issued prescription for patient ${body.patientId}`,
      ip: getClientIp(request),
    })
    return NextResponse.json(prescription, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create prescription' }, { status: 500 })
  }
}
