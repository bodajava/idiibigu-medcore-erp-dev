import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockInvoices } from '@/lib/mock-data'
import { logAudit, getClientIp } from '@/lib/audit'

export async function GET() {
  try {
    const invoices = await db.invoice.findMany({
      orderBy: { date: 'desc' },
      take: 50,
    })
    if (invoices.length === 0) {
      return NextResponse.json(mockInvoices)
    }
    return NextResponse.json(invoices)
  } catch {
    return NextResponse.json(mockInvoices)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const invoice = await db.invoice.create({
      data: {
        companyId: body.companyId || 'default',
        patientId: body.patientId,
        date: body.date,
        amount: body.amount,
        paid: body.paid || 0,
        status: body.status || 'pending',
        paymentMethod: body.paymentMethod || 'cash',
        insuranceProvider: body.insuranceProvider,
        items: JSON.stringify(body.items || []),
      },
    })
    await logAudit({
      userId: body.userId,
      action: 'create',
      entity: 'invoice',
      entityId: invoice.id,
      details: `Created invoice for patient ${body.patientId} - $${body.amount}`,
      ip: getClientIp(request),
    })
    return NextResponse.json(invoice, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 })
  }
}
