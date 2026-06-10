import { NextResponse } from 'next/server'
import { getCached, CACHE_KEYS } from '@/lib/cache'
import { fetchAllDoctors } from '@/lib/services/doctors'

export async function GET() {
  const { data, cached, durationMs } = await getCached(
    CACHE_KEYS.DOCTORS,
    fetchAllDoctors,
    300
  )

  return NextResponse.json(data, {
    headers: {
      'X-Cache': cached ? 'HIT' : 'MISS',
      'X-Response-Time': `${durationMs}ms`,
    },
  })
}
