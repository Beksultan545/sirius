import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { addReportJob } from '@/lib/queue'
import { z } from 'zod'

const schema = z.object({
  type: z.enum(['pdf', 'excel']),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const data = schema.parse(body)

    const job = await addReportJob({
      type: data.type,
      adminId: session.user.id,
      dateFrom: data.dateFrom,
      dateTo: data.dateTo,
    })

    return NextResponse.json({
      jobId: job.id,
      status: 'queued',
      message: `${data.type.toUpperCase()} есеп генерациялау кезекке қойылды`,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Queue unavailable'
    return NextResponse.json({ error: message }, { status: 503 })
  }
}
