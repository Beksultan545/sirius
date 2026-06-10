import { prisma } from '@/lib/prisma'
import { invalidateCache, CACHE_KEYS, invalidateCachePattern } from '@/lib/cache'
import { addEmailJob } from '@/lib/queue'
import { format } from 'date-fns'

export interface CreateAppointmentInput {
  patientId: string
  doctorId: string
  date: string
  time: string
  service: string
  notes?: string
}

export async function createAppointmentWithTransaction(input: CreateAppointmentInput) {
  const dateTime = new Date(`${input.date}T${input.time}:00`)
  const dayStart = new Date(`${input.date}T00:00:00`)
  const dayEnd = new Date(`${input.date}T23:59:59`)

  const appointment = await prisma.$transaction(async (tx) => {
    const conflict = await tx.appointment.findFirst({
      where: {
        doctorId: input.doctorId,
        date: dateTime,
        status: { not: 'CANCELLED' },
      },
    })

    if (conflict) {
      throw new Error('SLOT_TAKEN')
    }

    const dayCount = await tx.appointment.count({
      where: {
        doctorId: input.doctorId,
        date: { gte: dayStart, lte: dayEnd },
        status: { not: 'CANCELLED' },
      },
    })

    const schedule = await tx.schedule.findFirst({
      where: {
        doctorId: input.doctorId,
        dayOfWeek: dateTime.getDay(),
        isActive: true,
      },
    })

    if (!schedule) {
      throw new Error('NO_SCHEDULE')
    }

    return tx.appointment.create({
      data: {
        patientId: input.patientId,
        doctorId: input.doctorId,
        date: dateTime,
        service: input.service,
        notes: input.notes,
        status: 'CONFIRMED',
      },
      include: {
        doctor: { include: { user: true } },
        patient: true,
      },
    })
  })

  await invalidateCache(CACHE_KEYS.DOCTORS, CACHE_KEYS.ADMIN_STATS)
  await invalidateCachePattern(`cache:slots:${input.doctorId}:*`)

  try {
    await addEmailJob({
      type: 'appointment_reminder',
      appointmentIds: [appointment.id],
    })
  } catch {
    // queue unavailable — appointment still created
  }

  return appointment
}

export async function getAppointmentsOptimized(where: Record<string, unknown>) {
  return prisma.appointment.findMany({
    where,
    select: {
      id: true,
      date: true,
      duration: true,
      service: true,
      status: true,
      notes: true,
      diagnosis: true,
      treatment: true,
      price: true,
      patient: { select: { id: true, name: true, email: true, phone: true } },
      doctor: {
        select: {
          id: true,
          specialty: true,
          user: { select: { name: true } },
        },
      },
    },
    orderBy: { date: 'desc' },
  })
}
