import { NextRequest, NextResponse } from 'next/server'
import { verifyWebhookSignature, processPaymentWebhook } from '@/lib/integrations/payment'
import { z } from 'zod'

const payloadSchema = z.object({
  id: z.string(),
  appointmentId: z.string().optional(),
  amount: z.number().positive(),
  status: z.enum(['success', 'failed', 'pending']),
  provider: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const signature = req.headers.get('x-webhook-signature')

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  try {
    const body = JSON.parse(rawBody)
    const payload = payloadSchema.parse(body)
    const result = await processPaymentWebhook(payload, rawBody)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid payload', details: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Processing failed' },
      { status: 500 }
    )
  }
}
