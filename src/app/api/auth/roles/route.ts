import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - List all roles
export async function GET() {
  try {
    const roles = await db.role.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        _count: {
          select: { users: true },
        },
      },
    })

    return NextResponse.json({
      success: true,
      roles,
      total: roles.length,
    })
  } catch (error) {
    console.error('List roles error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch roles', details: String(error) },
      { status: 500 }
    )
  }
}

// POST - Create new role
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, nameAr, description, permissions } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Role name is required' },
        { status: 400 }
      )
    }

    // Check if role already exists
    const existingRole = await db.role.findUnique({
      where: { name },
    })

    if (existingRole) {
      return NextResponse.json(
        { error: 'A role with this name already exists' },
        { status: 409 }
      )
    }

    const role = await db.role.create({
      data: {
        name,
        nameAr: nameAr || null,
        description: description || null,
        permissions: permissions || '[]',
      },
    })

    return NextResponse.json(
      { success: true, role },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create role error:', error)
    return NextResponse.json(
      { error: 'Failed to create role', details: String(error) },
      { status: 500 }
    )
  }
}

// PUT - Update role
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Role id is required' },
        { status: 400 }
      )
    }

    // Check if role exists
    const existingRole = await db.role.findUnique({
      where: { id },
    })

    if (!existingRole) {
      return NextResponse.json(
        { error: 'Role not found' },
        { status: 404 }
      )
    }

    // If name is being updated, check for uniqueness
    if (updateData.name && updateData.name !== existingRole.name) {
      const nameTaken = await db.role.findUnique({
        where: { name: updateData.name },
      })
      if (nameTaken) {
        return NextResponse.json(
          { error: 'A role with this name already exists' },
          { status: 409 }
        )
      }
    }

    // Remove undefined fields
    const cleanData: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        cleanData[key] = value
      }
    }

    const role = await db.role.update({
      where: { id },
      data: cleanData,
    })

    return NextResponse.json({
      success: true,
      role,
    })
  } catch (error) {
    console.error('Update role error:', error)
    return NextResponse.json(
      { error: 'Failed to update role', details: String(error) },
      { status: 500 }
    )
  }
}

// DELETE - Delete role (only if no users assigned)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const roleId = searchParams.get('id')

    if (!roleId) {
      return NextResponse.json(
        { error: 'Role id is required' },
        { status: 400 }
      )
    }

    const existingRole = await db.role.findUnique({
      where: { id: roleId },
      include: {
        _count: {
          select: { users: true },
        },
      },
    })

    if (!existingRole) {
      return NextResponse.json(
        { error: 'Role not found' },
        { status: 404 }
      )
    }

    if (existingRole._count.users > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete role. There are users assigned to this role. Please reassign users before deleting.',
          userCount: existingRole._count.users,
        },
        { status: 409 }
      )
    }

    await db.role.delete({
      where: { id: roleId },
    })

    return NextResponse.json({
      success: true,
      message: 'Role deleted successfully',
    })
  } catch (error) {
    console.error('Delete role error:', error)
    return NextResponse.json(
      { error: 'Failed to delete role', details: String(error) },
      { status: 500 }
    )
  }
}
