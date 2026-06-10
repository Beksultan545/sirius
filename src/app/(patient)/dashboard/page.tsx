'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Plus } from 'lucide-react'
import { STATUS_LABELS, STATUS_COLORS, AppointmentWithRelations } from '@/types'

export default function PatientDashboard() {
  const { data: session } = useSession()
  const [appointments, setAppointments] = useState<AppointmentWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/appointments')
      .then((r) => r.json())
      .then((data) => setAppointments(data))
      .finally(() => setLoading(false))
  }, [])

  const upcoming = appointments
    .filter((a) => new Date(a.date) >= new Date() && a.status !== 'CANCELLED')
    .slice(0, 5)

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Личный кабинет</h1>
          <p className="text-muted-foreground">Добро пожаловать, {session?.user?.name}</p>
        </div>
        <Link href="/book">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Записаться
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Ближайшие записи
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Загрузка...</p>
          ) : upcoming.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">У вас нет предстоящих записей</p>
              <Link href="/book">
                <Button>Записаться на приём</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">{a.service}</p>
                    <p className="text-sm text-muted-foreground">
                      {a.doctor.user.name} · {format(new Date(a.date), 'd MMMM yyyy, HH:mm', { locale: ru })}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>
                    {STATUS_LABELS[a.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
