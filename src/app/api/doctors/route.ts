import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockDoctors } from '@/lib/mock-data'

export async function GET() {
  try {
    const doctors = await db.doctor.findMany({
      orderBy: { name: 'asc' },
      take: 50,
    })
    if (doctors.length === 0) {
      return NextResponse.json(mockDoctors)
    }
    return NextResponse.json(doctors)
  } catch {
    return NextResponse.json(mockDoctors)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const doctor = await db.doctor.create({
      data: {
        companyId: body.companyId || 'default',
        name: body.name,
        nameAr: body.nameAr,
        email: body.email,
        phone: body.phone,
        specialty: body.specialty,
        department: body.department,
        licenseNo: body.licenseNo,
        education: body.education,
        fee: body.fee || 0,
        status: body.status || 'available',
      },
    })
    return NextResponse.json(doctor, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create doctor' }, { status: 500 })
  }
}
