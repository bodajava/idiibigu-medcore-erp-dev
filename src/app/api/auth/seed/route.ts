import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface SeedRole {
  name: string
  nameAr: string
  description: string
  permissions: string
}

const defaultRoles: SeedRole[] = [
  {
    name: 'admin',
    nameAr: 'مدير النظام',
    description: 'Full system administrator with all permissions',
    permissions: JSON.stringify([
      'dashboard.read', 'dashboard.write',
      'patients.read', 'patients.write', 'patients.delete', 'patients.manage',
      'appointments.read', 'appointments.write', 'appointments.delete', 'appointments.manage',
      'doctors.read', 'doctors.write', 'doctors.delete', 'doctors.manage',
      'prescriptions.read', 'prescriptions.write', 'prescriptions.delete', 'prescriptions.manage',
      'laboratory.read', 'laboratory.write', 'laboratory.delete', 'laboratory.manage',
      'pharmacy.read', 'pharmacy.write', 'pharmacy.delete', 'pharmacy.manage',
      'billing.read', 'billing.write', 'billing.delete', 'billing.manage',
      'rooms.read', 'rooms.write', 'rooms.delete', 'rooms.manage',
      'nursing.read', 'nursing.write', 'nursing.delete', 'nursing.manage',
      'hr.read', 'hr.write', 'hr.delete', 'hr.manage',
      'crm.read', 'crm.write', 'crm.delete', 'crm.manage',
      'accounting.read', 'accounting.write', 'accounting.delete', 'accounting.manage',
      'reports.read', 'reports.write',
      'ai-assistant.read', 'ai-assistant.write',
      'settings.read', 'settings.write', 'settings.manage',
      'notifications.read', 'notifications.write', 'notifications.manage',
      'telemedicine.read', 'telemedicine.write', 'telemedicine.manage',
    ]),
  },
  {
    name: 'doctor',
    nameAr: 'طبيب',
    description: 'Physician with access to patient records, appointments, prescriptions, and lab results',
    permissions: JSON.stringify([
      'dashboard.read',
      'patients.read', 'patients.write',
      'appointments.read', 'appointments.write',
      'prescriptions.read', 'prescriptions.write',
      'laboratory.read', 'laboratory.write',
      'reports.read',
      'ai-assistant.read',
      'telemedicine.read', 'telemedicine.write',
      'notifications.read',
    ]),
  },
  {
    name: 'nurse',
    nameAr: 'ممرض/ة',
    description: 'Nursing staff with access to patients, nursing tasks, and appointments',
    permissions: JSON.stringify([
      'dashboard.read',
      'patients.read', 'patients.write',
      'appointments.read',
      'nursing.read', 'nursing.write',
      'laboratory.read',
      'notifications.read',
      'telemedicine.read',
    ]),
  },
  {
    name: 'receptionist',
    nameAr: 'موظف استقبال',
    description: 'Front desk staff with access to appointments, patients, and billing',
    permissions: JSON.stringify([
      'dashboard.read',
      'patients.read', 'patients.write',
      'appointments.read', 'appointments.write',
      'billing.read', 'billing.write',
      'crm.read', 'crm.write',
      'notifications.read',
    ]),
  },
  {
    name: 'pharmacist',
    nameAr: 'صيدلي',
    description: 'Pharmacy staff with access to prescriptions and pharmacy inventory',
    permissions: JSON.stringify([
      'dashboard.read',
      'prescriptions.read',
      'pharmacy.read', 'pharmacy.write',
      'notifications.read',
    ]),
  },
  {
    name: 'lab_tech',
    nameAr: 'فني مختبر',
    description: 'Laboratory technician with access to lab tests and results',
    permissions: JSON.stringify([
      'dashboard.read',
      'laboratory.read', 'laboratory.write',
      'patients.read',
      'notifications.read',
    ]),
  },
  {
    name: 'accountant',
    nameAr: 'محاسب',
    description: 'Accounting staff with access to billing and financial reports',
    permissions: JSON.stringify([
      'dashboard.read',
      'billing.read', 'billing.write', 'billing.manage',
      'accounting.read', 'accounting.write',
      'reports.read',
      'notifications.read',
    ]),
  },
  {
    name: 'hr_manager',
    nameAr: 'مدير الموارد البشرية',
    description: 'HR manager with access to employee records and HR management',
    permissions: JSON.stringify([
      'dashboard.read',
      'hr.read', 'hr.write', 'hr.manage',
      'reports.read',
      'notifications.read',
    ]),
  },
]

interface SeedUser {
  email: string
  password: string
  name: string
  nameAr: string
  phone: string
  roleName: string
  status: string
}

const defaultUsers: SeedUser[] = [
  {
    email: 'admin@medcore.com',
    password: 'admin123',
    name: 'System Admin',
    nameAr: 'مدير النظام',
    phone: '+1-555-0001',
    roleName: 'admin',
    status: 'active',
  },
  {
    email: 'doctor@medcore.com',
    password: 'doctor123',
    name: 'Dr. Emily Carter',
    nameAr: 'د. إيميلي كارتر',
    phone: '+1-555-0002',
    roleName: 'doctor',
    status: 'active',
  },
  {
    email: 'nurse@medcore.com',
    password: 'nurse123',
    name: 'Sarah Johnson',
    nameAr: 'سارة جونسون',
    phone: '+1-555-0003',
    roleName: 'nurse',
    status: 'active',
  },
  {
    email: 'reception@medcore.com',
    password: 'reception123',
    name: 'Layla Ahmed',
    nameAr: 'ليلى أحمد',
    phone: '+1-555-0004',
    roleName: 'receptionist',
    status: 'active',
  },
]

export async function POST() {
  try {
    let rolesCreated = 0
    let rolesSkipped = 0
    let usersCreated = 0
    let usersSkipped = 0

    // Seed roles
    for (const roleData of defaultRoles) {
      const existing = await db.role.findUnique({
        where: { name: roleData.name },
      })

      if (!existing) {
        await db.role.create({
          data: {
            name: roleData.name,
            nameAr: roleData.nameAr,
            description: roleData.description,
            permissions: roleData.permissions,
          },
        })
        rolesCreated++
      } else {
        // Update permissions if changed
        await db.role.update({
          where: { name: roleData.name },
          data: {
            nameAr: roleData.nameAr,
            description: roleData.description,
            permissions: roleData.permissions,
          },
        })
        rolesSkipped++
      }
    }

    // Seed users
    for (const userData of defaultUsers) {
      const existingUser = await db.user.findUnique({
        where: { email: userData.email },
      })

      if (!existingUser) {
        const role = await db.role.findUnique({
          where: { name: userData.roleName },
        })

        await db.user.create({
          data: {
            email: userData.email,
            password: userData.password,
            name: userData.name,
            nameAr: userData.nameAr,
            phone: userData.phone,
            role: userData.roleName,
            ...(role ? { roleId: role.id } : {}),
            status: userData.status,
            preferences: JSON.stringify({ language: 'en', theme: 'light' }),
          },
        })
        usersCreated++
      } else {
        usersSkipped++
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      data: {
        rolesCreated,
        rolesSkipped,
        usersCreated,
        usersSkipped,
        totalRoles: defaultRoles.length,
        totalUsers: defaultUsers.length,
      },
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json(
      { error: 'Failed to seed database', details: String(error) },
      { status: 500 }
    )
  }
}
