import { NextResponse } from 'next/server'
import { getCached, CACHE_KEYS, invalidateCache } from '@/lib/cache'
import { fetchAllDoctors } from '@/lib/services/doctors'

export async function GET() {
  await invalidateCache(CACHE_KEYS.DOCTORS)

  const cold = await getCached('benchmark:doctors:cold', fetchAllDoctors, 300)
  const warm = await getCached('benchmark:doctors:cold', fetchAllDoctors, 300)

  await invalidateCache('benchmark:doctors:cold')

  return NextResponse.json({
    description: 'Кэштеу демонстрациясы — дәрігерлер тізімі',
    coldCache: {
      cached: cold.cached,
      durationMs: cold.durationMs,
      doctorsCount: cold.data.length,
    },
    warmCache: {
      cached: warm.cached,
      durationMs: warm.durationMs,
      doctorsCount: warm.data.length,
    },
    improvement:
      cold.durationMs > 0
        ? `${Math.round((1 - warm.durationMs / cold.durationMs) * 100)}% faster`
        : 'N/A',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  })
}
