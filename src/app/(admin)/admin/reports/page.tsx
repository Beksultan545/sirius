'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Download, Mail, Loader2 } from 'lucide-react'

interface ReportFile {
  name: string
  size: number
  createdAt: string
}

export default function AdminReportsPage() {
  const [files, setFiles] = useState<ReportFile[]>([])
  const [loading, setLoading] = useState<string | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)

  const fetchFiles = useCallback(() => {
    fetch('/api/reports')
      .then((r) => r.json())
      .then((d) => setFiles(d.files || []))
  }, [])

  useEffect(() => {
    fetchFiles()
  }, [fetchFiles])

  const pollJob = async (id: string, queue: string) => {
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 2000))
      const res = await fetch(`/api/jobs/${id}?queue=${queue}`)
      if (!res.ok) continue
      const job = await res.json()
      if (job.state === 'completed') {
        toast.success('Тапсырма орындалды!')
        fetchFiles()
        setJobId(null)
        return
      }
      if (job.state === 'failed') {
        toast.error(`Қате: ${job.failedReason}`)
        setJobId(null)
        return
      }
    }
    toast.error('Уақыт асып кетті')
    setJobId(null)
  }

  const generateReport = async (type: 'pdf' | 'excel') => {
    setLoading(type)
    try {
      const res = await fetch('/api/jobs/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Queue қатесі — worker іске қосылған ба?')
        return
      }
      toast.success(data.message)
      setJobId(data.jobId)
      pollJob(data.jobId, 'reports')
    } finally {
      setLoading(null)
    }
  }

  const sendBulkEmail = async () => {
    setLoading('email')
    try {
      const res = await fetch('/api/jobs/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'bulk_notification',
          subject: 'DentalCare — Акция',
          message: 'Бізде жаңа қызметтер! Онлайн жазылыңыз.',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Queue қатесі')
        return
      }
      toast.success(data.message)
      pollJob(data.jobId, 'emails')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Есептер және фондық тапсырмалар</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Есеп генерациялау (BullMQ)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              PDF/Excel есептер фондық режимде генерацияланады — main thread бұғатталмайды.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => generateReport('pdf')} disabled={!!loading}>
                {loading === 'pdf' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                PDF есеп
              </Button>
              <Button variant="outline" onClick={() => generateReport('excel')} disabled={!!loading}>
                {loading === 'excel' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Excel есеп
              </Button>
            </div>
            {jobId && <p className="text-xs text-muted-foreground">Job ID: {jobId}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Жаппай email (BullMQ)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Барлық пациенттерге хабарландыру жіберу — асинхронды тапсырма.
            </p>
            <Button onClick={sendBulkEmail} disabled={!!loading}>
              {loading === 'email' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Жаппай хат жіберу
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Генерацияланған файлдар</CardTitle>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Файлдар жоқ</p>
          ) : (
            <div className="space-y-2">
              {files.map((f) => (
                <div key={f.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{f.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(f.size / 1024).toFixed(1)} KB · {new Date(f.createdAt).toLocaleString('ru')}
                    </p>
                  </div>
                  <a href={`/api/reports/${f.name}`} download>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
