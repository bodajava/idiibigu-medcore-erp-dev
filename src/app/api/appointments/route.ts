import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockAppointments } from '@/lib/mock-data'
import { logAudit, getClientIp } from '@/lib/audit'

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
    await logAudit({
      userId: body.userId,
      action: 'create',
      entity: 'appointment',
      entityId: appointment.id,
      details: `Booked appointment for ${body.patientId} with ${body.doctorId} on ${body.date}`,
      ip: getClientIp(request),
    })
    return NextResponse.json(appointment, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 })
  }
}
