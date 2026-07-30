import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockPatients } from '@/lib/mock-data'
import { logAudit, getClientIp } from '@/lib/audit'

export async function GET() {
  try {
    const patients = await db.patient.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    if (patients.length === 0) {
      return NextResponse.json(mockPatients)
    }
    return NextResponse.json(patients)
  } catch {
    return NextResponse.json(mockPatients)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const patient = await db.patient.create({
      data: {
        companyId: body.companyId || 'default',
        name: body.name,
        nationalId: body.nationalId,
        email: body.email,
        phone: body.phone,
        gender: body.gender || 'male',
        dob: body.dob,
        bloodType: body.bloodType,
        insurance: body.insurance,
        status: body.status || 'active',
        address: body.address,
        allergies: JSON.stringify(body.allergies || []),
        chronicDiseases: JSON.stringify(body.chronicDiseases || []),
        emergencyContact: body.emergencyContact,
      },
    })
    await logAudit({
      userId: body.userId,
      action: 'create',
      entity: 'patient',
      entityId: patient.id,
      details: `Registered patient ${patient.name}`,
      ip: getClientIp(request),
    })
    return NextResponse.json(patient, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create patient' }, { status: 500 })
  }
}
