import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { addMinutes, format, parse } from 'date-fns'
import { getCached, CACHE_KEYS } from '@/lib/cache'

async function computeSlots(doctorId: string, date: string): Promise<string[]> {
  const dayOfWeek = new Date(date + 'T12:00:00').getDay()
  const schedule = await prisma.schedule.findFirst({
    where: { doctorId, dayOfWeek, isActive: true },
  })

  if (!schedule) return []

  const existing = await prisma.appointment.findMany({
    where: {
      doctorId,
      date: {
        gte: new Date(`${date}T00:00:00`),
        lt: new Date(`${date}T23:59:59`),
      },
      status: { not: 'CANCELLED' },
    },
    select: { date: true },
  })

  const slots: string[] = []
  let current = parse(schedule.startTime, 'HH:mm', new Date(date))
  const end = parse(schedule.endTime, 'HH:mm', new Date(date))

  while (current < end) {
    const slotTime = format(current, 'HH:mm')
    const isBooked = existing.some((a) => format(new Date(a.date), 'HH:mm') === slotTime)
    if (!isBooked) slots.push(slotTime)
    current = addMinutes(current, 60)
  }

  return slots
}

export async function GET(req: NextRequest) {
  const doctorId = req.nextUrl.searchParams.get('doctorId')
  const date = req.nextUrl.searchParams.get('date')

  if (!doctorId || !date) {
    return NextResponse.json({ error: 'Missing params' }, { status: 400 })
  }

  const { data, cached, durationMs } = await getCached(
    CACHE_KEYS.slots(doctorId, date),
    () => computeSlots(doctorId, date),
    60
  )

  return NextResponse.json(data, {
    headers: {
      'X-Cache': cached ? 'HIT' : 'MISS',
      'X-Response-Time': `${durationMs}ms`,
    },
  })
}
