import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import crypto from 'crypto'

export async function POST() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const payload = {
    id: `pay_test_${Date.now()}`,
    amount: 15000,
    status: 'success' as const,
    provider: 'kaspi',
  }

  const secret = process.env.PAYMENT_WEBHOOK_SECRET || 'whsec_dental_clinic_2024'
  const body = JSON.stringify(payload)
  const signature = crypto.createHmac('sha256', secret).update(body).digest('hex')

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/webhooks/payment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-webhook-signature': signature,
    },
    body,
  })

  const data = await res.json()
  return NextResponse.json({ status: res.status, ...data })
}
