'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AppointmentWithRelations, STATUS_LABELS, STATUS_COLORS } from '@/types'

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/appointments')
      .then((r) => r.json())
      .then((data) => setAppointments(data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Мои записи</h1>
        <Link href="/book">
          <Button>Новая запись</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Все записи</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Загрузка...</p>
          ) : appointments.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">У вас пока нет записей</p>
              <Link href="/book">
                <Button>Записаться на приём</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((a) => (
                <div key={a.id} className="p-4 rounded-lg border">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{a.service}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Врач: {a.doctor.user.name} ({a.doctor.specialty})
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(a.date), 'd MMMM yyyy, HH:mm', { locale: ru })}
                      </p>
                      {a.notes && (
                        <p className="text-sm text-muted-foreground mt-1">Заметки: {a.notes}</p>
                      )}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>
                      {STATUS_LABELS[a.status]}
                    </span>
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
