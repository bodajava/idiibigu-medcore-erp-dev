import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockAppointments } from '@/lib/mock-data'

export async function GET() {
  try {
    const appointments = await db.appointment.findMany({
      orderBy: { date: 'desc' },
      take: 50,
    })
    if (appointments.length === 0) {
      return NextResponse.json(mockAppointments)
    }
    return NextResponse.json(appointments)
  } catch {
    return NextResponse.json(mockAppointments)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const appointment = await db.appointment.create({
      data: {
        companyId: body.companyId || 'default',
        patientId: body.patientId,
        doctorId: body.doctorId,
        date: body.date,
        time: body.time,
        duration: body.duration || 30,
        status: body.status || 'scheduled',
        type: body.type || 'consultation',
        notes: body.notes,
        room: body.room,
      },
    })
    return NextResponse.json(appointment, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 })
  }
}
