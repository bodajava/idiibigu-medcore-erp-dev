import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - List all users (with role info, exclude passwords)
export async function GET() {
  try {
    const users = await db.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        roleObj: true,
      },
    })

    // Remove passwords from all users
    const usersWithoutPasswords = users.map(({ password: _, ...user }) => user)

    return NextResponse.json({
      success: true,
      users: usersWithoutPasswords,
      total: usersWithoutPasswords.length,
    })
  } catch (error) {
    console.error('List users error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users', details: String(error) },
      { status: 500 }
    )
  }
}

// POST - Create new user
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, name, nameAr, phone, role, roleId, status } = body

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'A user with this email already exists' },
        { status: 409 }
      )
    }

    // Resolve role - use roleId if provided, otherwise find by role name
    let resolvedRoleId = roleId
    if (!resolvedRoleId && role) {
      const roleRecord = await db.role.findUnique({
        where: { name: role },
      })
      resolvedRoleId = roleRecord?.id
    }

    const user = await db.user.create({
      data: {
        email: email.toLowerCase(),
        password,
        name,
        nameAr: nameAr || null,
        phone: phone || null,
        role: role || 'staff',
        roleId: resolvedRoleId || null,
        status: status || 'active',
        preferences: JSON.stringify({ language: 'en', theme: 'light' }),
      },
      include: {
        roleObj: true,
      },
    })

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json(
      { success: true, user: userWithoutPassword },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create user error:', error)
    return NextResponse.json(
      { error: 'Failed to create user', details: String(error) },
      { status: 500 }
    )
  }
}

// PUT - Update user
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: 'User id is required' },
        { status: 400 }
      )
    }

    // Check if user exists
    const existingUser = await db.user.findUnique({
      where: { id },
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // If email is being updated, check for uniqueness
    if (updateData.email && updateData.email !== existingUser.email) {
      const emailTaken = await db.user.findUnique({
        where: { email: updateData.email.toLowerCase() },
      })
      if (emailTaken) {
        return NextResponse.json(
          { error: 'A user with this email already exists' },
          { status: 409 }
        )
      }
    }

    // If role name is provided, resolve to roleId
    if (updateData.role && !updateData.roleId) {
      const roleRecord = await db.role.findUnique({
        where: { name: updateData.role },
      })
      if (roleRecord) {
        updateData.roleId = roleRecord.id
      }
    }

    // Normalize email if present
    if (updateData.email) {
      updateData.email = updateData.email.toLowerCase()
    }

    // Remove undefined fields
    const cleanData: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        cleanData[key] = value
      }
    }

    const user = await db.user.update({
      where: { id },
      data: cleanData,
      include: {
        roleObj: true,
      },
    })

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      user: userWithoutPassword,
    })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Failed to update user', details: String(error) },
      { status: 500 }
    )
  }
}

// DELETE - Delete user
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('id')

    if (!userId) {
      return NextResponse.json(
        { error: 'User id is required' },
        { status: 400 }
      )
    }

    const existingUser = await db.user.findUnique({
      where: { id: userId },
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    await db.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
    })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Failed to delete user', details: String(error) },
      { status: 500 }
    )
  }
}
