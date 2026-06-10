import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { AppointmentStatus } from '@/types'
import { createAppointmentWithTransaction, getAppointmentsOptimized } from '@/lib/services/appointments'
import { invalidateCache, CACHE_KEYS, invalidateCachePattern } from '@/lib/cache'

const createSchema = z.object({
  doctorId: z.string(),
  date: z.string(),
  time: z.string(),
  service: z.string(),
  notes: z.string().optional(),
})

const updateSchema = z.object({
  id: z.string(),
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = createSchema.parse(body)

    const appointment = await createAppointmentWithTransaction({
      patientId: session.user.id,
      doctorId: data.doctorId,
      date: data.date,
      time: data.time,
      service: data.service,
      notes: data.notes,
    })

    return NextResponse.json(appointment)
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'SLOT_TAKEN') {
        return NextResponse.json({ error: 'Бұл уақыт бос емес' }, { status: 409 })
      }
      if (error.message === 'NO_SCHEDULE') {
        return NextResponse.json({ error: 'Дәрігер бұл күні жұмыс істемейді' }, { status: 400 })
      }
    }
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const status = req.nextUrl.searchParams.get('status')

  const where =
    session.user.role === 'ADMIN'
      ? status
        ? { status: status as AppointmentStatus }
        : {}
      : session.user.role === 'DOCTOR'
        ? { doctor: { userId: session.user.id } }
        : { patientId: session.user.id }

  const appointments = await getAppointmentsOptimized(where)
  return NextResponse.json(appointments)
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const data = updateSchema.parse(body)

    const appointment = await prisma.appointment.update({
      where: { id: data.id },
      data: { status: data.status },
      include: {
        doctor: { include: { user: true } },
        patient: true,
      },
    })

    await invalidateCache(CACHE_KEYS.ADMIN_STATS)
    await invalidateCachePattern('cache:slots:*')

    return NextResponse.json(appointment)
  } catch {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
  }
}
