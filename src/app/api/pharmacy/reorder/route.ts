import { NextResponse } from 'next/server'
import { logAudit, getClientIp } from '@/lib/audit'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    // In a full implementation, this would create a reorder record in the database
    // For now, we acknowledge the reorder request
    const reorder = {
      id: `RO-${Date.now()}`,
      medicineId: body.medicineId,
      reorderQty: body.reorderQty,
      supplier: body.supplier,
      priority: body.priority,
      deliveryDate: body.deliveryDate,
      notes: body.notes,
      unitCost: body.unitCost || 0,
      totalCost: body.totalCost || 0,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    await logAudit({
      userId: body.userId,
      action: 'create',
      entity: 'pharmacyReorder',
      entityId: reorder.id,
      details: `Reordered ${body.reorderQty} units of medicine ${body.medicineId} from ${body.supplier}`,
      ip: getClientIp(request),
    })
    return NextResponse.json(reorder, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to submit reorder' }, { status: 500 })
  }
}
