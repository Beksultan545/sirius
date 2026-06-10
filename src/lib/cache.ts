import { redis, isRedisAvailable } from './redis'

const memoryCache = new Map<string, { value: string; expires: number }>()

export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 300
): Promise<{ data: T; cached: boolean; durationMs: number }> {
  const start = Date.now()

  if (await isRedisAvailable()) {
    try {
      const cached = await redis.get(key)
      if (cached) {
        return { data: JSON.parse(cached) as T, cached: true, durationMs: Date.now() - start }
      }
    } catch {
      // fallback to memory
    }
  }

  const memEntry = memoryCache.get(key)
  if (memEntry && memEntry.expires > Date.now()) {
    return { data: JSON.parse(memEntry.value) as T, cached: true, durationMs: Date.now() - start }
  }

  const data = await fetcher()
  const serialized = JSON.stringify(data)

  if (await isRedisAvailable()) {
    try {
      await redis.setex(key, ttlSeconds, serialized)
    } catch {
      memoryCache.set(key, { value: serialized, expires: Date.now() + ttlSeconds * 1000 })
    }
  } else {
    memoryCache.set(key, { value: serialized, expires: Date.now() + ttlSeconds * 1000 })
  }

  return { data, cached: false, durationMs: Date.now() - start }
}

export async function invalidateCache(...keys: string[]): Promise<void> {
  if (await isRedisAvailable()) {
    try {
      if (keys.length > 0) await redis.del(...keys)
    } catch {
      // ignore
    }
  }
  keys.forEach((k) => memoryCache.delete(k))
}

export async function invalidateCachePattern(pattern: string): Promise<void> {
  if (await isRedisAvailable()) {
    try {
      const keys = await redis.keys(pattern)
      if (keys.length > 0) await redis.del(...keys)
    } catch {
      // ignore
    }
  }
  const prefix = pattern.replace('*', '')
  Array.from(memoryCache.keys()).forEach((key) => {
    if (key.startsWith(prefix)) memoryCache.delete(key)
  })
}

export const CACHE_KEYS = {
  DOCTORS: 'cache:doctors:all',
  ADMIN_STATS: 'cache:admin:stats',
  slots: (doctorId: string, date: string) => `cache:slots:${doctorId}:${date}`,
} as const
