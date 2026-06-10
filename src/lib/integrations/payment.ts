import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

export interface PaymentWebhookPayload {
  id: string
  appointmentId?: string
  amount: number
  status: 'success' | 'failed' | 'pending'
  provider?: string
}

export function verifyWebhookSignature(
  payload: string,
  signature: string | null
): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || 'whsec_dental_clinic_2024'
  if (!signature) return false

  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')

  if (signature.length !== expected.length) return false
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
}

export async function processPaymentWebhook(
  payload: PaymentWebhookPayload,
  rawPayload: string
): Promise<{ success: boolean; message: string }> {
  const existing = await prisma.paymentLog.findUnique({
    where: { externalId: payload.id },
  })

  if (existing) {
    return { success: true, message: 'Payment already processed (idempotent)' }
  }

  await prisma.$transaction(async (tx) => {
    await tx.paymentLog.create({
      data: {
        externalId: payload.id,
        appointmentId: payload.appointmentId,
        amount: payload.amount,
        status: payload.status,
        provider: payload.provider || 'kaspi',
        rawPayload,
      },
    })

    if (payload.appointmentId && payload.status === 'success') {
      await tx.appointment.update({
        where: { id: payload.appointmentId },
        data: {
          paymentId: payload.id,
          status: 'CONFIRMED',
        },
      })
    }
  })

  await prisma.integrationLog.create({
    data: {
      source: 'payment',
      action: 'webhook_received',
      status: payload.status === 'success' ? 'success' : 'failed',
      message: `Payment ${payload.id}: ${payload.status}, amount: ${payload.amount}`,
      metadata: rawPayload,
    },
  })

  return { success: true, message: 'Payment processed successfully' }
}
