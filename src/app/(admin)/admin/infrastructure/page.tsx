'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Database, Zap, Loader2 } from 'lucide-react'

interface BenchmarkResult {
  description: string
  coldCache: { cached: boolean; durationMs: number; doctorsCount: number }
  warmCache: { cached: boolean; durationMs: number; doctorsCount: number }
  improvement: string
  redisUrl: string
}

export default function InfrastructurePage() {
  const [result, setResult] = useState<BenchmarkResult | null>(null)
  const [loading, setLoading] = useState(false)

  const runBenchmark = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/benchmark/cache')
      const data = await res.json()
      setResult(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Инфрақұрылым</h1>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Database className="h-8 w-8 mx-auto text-primary mb-2" />
            <p className="font-semibold">SQLite + Prisma</p>
            <p className="text-xs text-muted-foreground mt-1">Индекстер, триггерлер, транзакциялар</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Zap className="h-8 w-8 mx-auto text-amber-500 mb-2" />
            <p className="font-semibold">Redis Cache</p>
            <p className="text-xs text-muted-foreground mt-1">Дәрігерлер, слоттар, статистика</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Badge className="mb-2">Docker</Badge>
            <p className="font-semibold">Контейнерлеу</p>
            <p className="text-xs text-muted-foreground mt-1">app + worker + redis + mock-odoo</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Redis кэш бенчмарк</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Дәрігерлер тізімін алу — кэшсіз (cold) vs кэшпен (warm) салыстыру.
            API жауап беру уақытын қысқарту демонстрациясы.
          </p>
          <Button onClick={runBenchmark} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Бенчмарк іске қосу
          </Button>

          {result && (
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div className="p-4 border rounded-lg">
                <p className="text-sm font-medium">Cold (кэшсіз)</p>
                <p className="text-2xl font-bold text-red-600">{result.coldCache.durationMs}ms</p>
                <Badge variant="outline" className="mt-1">
                  {result.coldCache.cached ? 'HIT' : 'MISS'}
                </Badge>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm font-medium">Warm (кэшпен)</p>
                <p className="text-2xl font-bold text-green-600">{result.warmCache.durationMs}ms</p>
                <Badge variant="outline" className="mt-1">
                  {result.warmCache.cached ? 'HIT' : 'MISS'}
                </Badge>
              </div>
              <div className="sm:col-span-2 p-4 bg-primary/5 rounded-lg text-center">
                <p className="text-sm text-muted-foreground">Жақсарту</p>
                <p className="text-xl font-bold text-primary">{result.improvement}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
