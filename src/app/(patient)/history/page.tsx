'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AppointmentWithRelations } from '@/types'
import { FileText } from 'lucide-react'

export default function HistoryPage() {
  const [appointments, setAppointments] = useState<AppointmentWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/appointments')
      .then((r) => r.json())
      .then((data) => {
        const completed = data.filter(
          (a: AppointmentWithRelations) => a.status === 'COMPLETED'
        )
        setAppointments(completed)
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">История лечения</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Завершённые визиты
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Загрузка...</p>
          ) : appointments.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>История лечения пока пуста</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((a) => (
                <div key={a.id} className="p-4 rounded-lg border space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{a.service}</p>
                      <p className="text-sm text-muted-foreground">
                        {a.doctor.user.name} · {format(new Date(a.date), 'd MMMM yyyy', { locale: ru })}
                      </p>
                    </div>
                    {a.price && (
                      <span className="text-sm font-medium">{a.price.toLocaleString()} ₸</span>
                    )}
                  </div>
                  {a.diagnosis && (
                    <p className="text-sm"><span className="font-medium">Диагноз:</span> {a.diagnosis}</p>
                  )}
                  {a.treatment && (
                    <p className="text-sm"><span className="font-medium">Лечение:</span> {a.treatment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
