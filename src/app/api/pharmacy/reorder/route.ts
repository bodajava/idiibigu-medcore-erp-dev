import { NextResponse } from 'next/server'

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
    return NextResponse.json(reorder, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to submit reorder' }, { status: 500 })
  }
}
