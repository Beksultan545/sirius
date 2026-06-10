'use client'

import { useEffect, useState } from 'react'
import { format, isToday, isFuture } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Users, CheckCircle, Clock } from 'lucide-react'
import { STATUS_LABELS, STATUS_COLORS, AppointmentWithRelations } from '@/types'

interface DoctorProfile {
  specialty: string
  experience: number
  rating: number
  user: { name: string }
  _count: { appointments: number }
}

export default function DoctorDashboardPage() {
  const [profile, setProfile] = useState<DoctorProfile | null>(null)
  const [appointments, setAppointments] = useState<AppointmentWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/doctor/profile').then((r) => r.json()),
      fetch('/api/appointments').then((r) => r.json()),
    ]).then(([prof, appts]) => {
      setProfile(prof)
      setAppointments(appts)
    }).finally(() => setLoading(false))
  }, [])

  const todayList = appointments.filter((a) => isToday(new Date(a.date)) && a.status !== 'CANCELLED')
  const upcoming = appointments.filter((a) => isFuture(new Date(a.date)) && a.status !== 'CANCELLED')
  const completed = appointments.filter((a) => a.status === 'COMPLETED')

  const stats = [
    { title: 'Сегодня', value: todayList.length, icon: Calendar, color: 'text-blue-600' },
    { title: 'Предстоящие', value: upcoming.length, icon: Clock, color: 'text-amber-600' },
    { title: 'Завершено', value: completed.length, icon: CheckCircle, color: 'text-green-600' },
    { title: 'Всего приёмов', value: appointments.length, icon: Users, color: 'text-purple-600' },
  ]

  if (loading) {
    return <div className="p-6 text-muted-foreground">Загрузка...</div>
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Кабинет врача</h1>
        {profile && (
          <p className="text-muted-foreground mt-1">
            {profile.user.name} · {profile.specialty} · {profile.experience} лет опыта · ★ {profile.rating.toFixed(1)}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.title}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Icon className="h-4 w-4" />
                  <span className="text-sm">{s.title}</span>
                </div>
                <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Приёмы на сегодня</CardTitle>
        </CardHeader>
        <CardContent>
          {todayList.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">На сегодня записей нет</p>
          ) : (
            <div className="space-y-3">
              {todayList.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{a.patient.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(a.date), 'HH:mm')} · {a.service}
                    </p>
                    {a.notes && <p className="text-xs text-muted-foreground mt-1">{a.notes}</p>}
                  </div>
                  <Badge className={STATUS_COLORS[a.status]}>{STATUS_LABELS[a.status]}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
