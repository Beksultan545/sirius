'use client'

import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, Webhook, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface IntegrationLog {
  id: string
  source: string
  action: string
  status: string
  message: string | null
  createdAt: string
}

export default function AdminIntegrationsPage() {
  const [logs, setLogs] = useState<IntegrationLog[]>([])
  const [syncing, setSyncing] = useState(false)

  const fetchLogs = () => {
    fetch('/api/integrations/logs')
      .then((r) => r.json())
      .then(setLogs)
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const syncOdoo = async () => {
    setSyncing(true)
    try {
      const res = await fetch('/api/integrations/odoo/sync', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        toast.success(data.message)
      } else {
        toast.error(`${data.code || 'Error'}: ${data.error}`)
      }
      fetchLogs()
    } finally {
      setSyncing(false)
    }
  }

  const testWebhook = async () => {
    const res = await fetch('/api/integrations/test-webhook', { method: 'POST' })
    const data = await res.json()
    if (res.ok) {
      toast.success(data.message || 'Webhook сәтті өңделді')
    } else {
      toast.error(data.error || 'Webhook қатесі')
    }
    fetchLogs()
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Сыртқы интеграциялар</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Odoo синхрондау
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Odoo API-ден дәрігерлер тізімін алу (retry, timeout өңдеуімен).
              Mock сервер: localhost:4000
            </p>
            <Button onClick={syncOdoo} disabled={syncing}>
              {syncing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Синхрондау
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Webhook className="h-5 w-5" />
              Төлем Webhook
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              HMAC-SHA256 қолтаңбасымен webhook тестілеу.
              Endpoint: POST /api/webhooks/payment
            </p>
            <Button variant="outline" onClick={testWebhook}>
              Webhook тестілеу
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Интеграция логтары</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Логтар жоқ</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="flex items-start justify-between p-3 border rounded-lg text-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{log.source}</Badge>
                      <span className="font-medium">{log.action}</span>
                    </div>
                    {log.message && (
                      <p className="text-muted-foreground mt-1">{log.message}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <Badge
                      variant={log.status === 'success' ? 'default' : 'destructive'}
                      className="text-xs"
                    >
                      {log.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(log.createdAt), 'd MMM HH:mm', { locale: ru })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
