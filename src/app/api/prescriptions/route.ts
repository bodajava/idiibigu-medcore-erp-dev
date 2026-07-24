import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const prescriptions = await db.prescription.findMany({
      orderBy: { date: 'desc' },
      take: 50,
    })
    return NextResponse.json(prescriptions)
  } catch {
    return NextResponse.json([], { status: 200 })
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
    return NextResponse.json(prescription, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create prescription' }, { status: 500 })
  }
}
