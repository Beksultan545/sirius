import { prisma } from '@/lib/prisma'
import { fetchWithRetry, ExternalApiError } from './http-client'
import { invalidateCache, CACHE_KEYS } from '@/lib/cache'

export interface OdooEmployee {
  id: string
  name: string
  email: string
  specialty: string
  experience: number
  bio?: string
}

export async function fetchOdooEmployees(): Promise<OdooEmployee[]> {
  const baseUrl = process.env.ODOO_API_URL || 'http://localhost:4000'
  const apiKey = process.env.ODOO_API_KEY || 'odoo_mock_key_123'

  const response = await fetchWithRetry(`${baseUrl}/api/employees`, {
    headers: { 'X-API-Key': apiKey },
    timeoutMs: 8000,
    retries: 2,
  })

  if (!response.ok) {
    throw new ExternalApiError(
      `Odoo API error: ${response.status}`,
      response.status,
      response.status >= 500 ? 'SERVER_ERROR' : 'CLIENT_ERROR'
    )
  }

  const data = await response.json()
  return data.employees as OdooEmployee[]
}

export async function syncDoctorsFromOdoo(): Promise<{
  synced: number
  created: number
  updated: number
  errors: string[]
}> {
  const result = { synced: 0, created: 0, updated: 0, errors: [] as string[] }

  try {
    const employees = await fetchOdooEmployees()

    for (const emp of employees) {
      try {
        const existing = await prisma.doctor.findFirst({
          where: { OR: [{ externalId: emp.id }, { user: { email: emp.email } }] },
          include: { user: true },
        })

        if (existing) {
          await prisma.doctor.update({
            where: { id: existing.id },
            data: {
              specialty: emp.specialty,
              experience: emp.experience,
              bio: emp.bio,
              externalId: emp.id,
            },
          })
          result.updated++
        } else {
          const bcrypt = await import('bcryptjs')
          await prisma.user.create({
            data: {
              email: emp.email,
              password: await bcrypt.hash('doctor123', 10),
              name: emp.name,
              role: 'DOCTOR',
              doctor: {
                create: {
                  specialty: emp.specialty,
                  experience: emp.experience,
                  bio: emp.bio,
                  externalId: emp.id,
                  schedules: {
                    create: [1, 2, 3, 4, 5].map((day) => ({
                      dayOfWeek: day,
                      startTime: '09:00',
                      endTime: '18:00',
                    })),
                  },
                },
              },
            },
          })
          result.created++
        }
        result.synced++
      } catch (e) {
        result.errors.push(`${emp.email}: ${e instanceof Error ? e.message : String(e)}`)
      }
    }

    await prisma.integrationLog.create({
      data: {
        source: 'odoo',
        action: 'sync_doctors',
        status: 'success',
        message: `Synced ${result.synced} doctors (${result.created} new, ${result.updated} updated)`,
        metadata: JSON.stringify(result),
      },
    })

    await invalidateCache(CACHE_KEYS.DOCTORS)
  } catch (error) {
    const message = error instanceof ExternalApiError
      ? `[${error.code}] ${error.message}`
      : error instanceof Error ? error.message : String(error)

    await prisma.integrationLog.create({
      data: {
        source: 'odoo',
        action: 'sync_doctors',
        status: 'error',
        message,
      },
    })

    throw error
  }

  return result
}
