import { prisma } from '@/lib/prisma'

export async function fetchAllDoctors() {
  return prisma.doctor.findMany({
    include: {
      user: { select: { name: true, email: true } },
      schedules: { where: { isActive: true } },
      _count: { select: { appointments: true } },
    },
    orderBy: { rating: 'desc' },
  })
}

export async function fetchDoctorsUncached() {
  const start = Date.now()
  const doctors = await fetchAllDoctors()
  return { doctors, durationMs: Date.now() - start }
}
