import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'DOCTOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const doctor = await prisma.doctor.findUnique({
    where: { userId: session.user.id },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      schedules: { where: { isActive: true }, orderBy: { dayOfWeek: 'asc' } },
      _count: { select: { appointments: true } },
    },
  })

  if (!doctor) {
    return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 })
  }

  return NextResponse.json(doctor)
}
