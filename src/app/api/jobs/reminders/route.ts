import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { addEmailJob } from '@/lib/queue'
import { z } from 'zod'

const schema = z.object({
  type: z.enum(['appointment_reminder', 'bulk_notification']),
  appointmentIds: z.array(z.string()).optional(),
  subject: z.string().optional(),
  message: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const data = schema.parse(body)

    const job = await addEmailJob({
      type: data.type,
      appointmentIds: data.appointmentIds,
      subject: data.subject,
      message: data.message,
    })

    return NextResponse.json({
      jobId: job.id,
      status: 'queued',
      message: 'Email тапсырмасы кезекке қойылды',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Queue unavailable'
    return NextResponse.json({ error: message }, { status: 503 })
  }
}
