import { db } from '@/lib/db'

interface LogAuditParams {
  userId?: string | null
  action: string
  entity: string
  entityId?: string | null
  details?: string | null
  ip?: string | null
}

export async function logAudit({ userId, action, entity, entityId, details, ip }: LogAuditParams) {
  try {
    await db.auditLog.create({
      data: {
        userId: userId || null,
        action,
        entity,
        entityId: entityId || null,
        details: details || null,
        ip: ip || null,
      },
    })
  } catch (error) {
    console.error('Failed to write audit log:', error)
  }
}

export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim()
    if (firstIp && firstIp.length > 0) {
      return firstIp
    }
  }
  return request.headers.get('x-real-ip')
}
