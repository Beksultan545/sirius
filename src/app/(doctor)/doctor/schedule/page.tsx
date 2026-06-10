'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock } from 'lucide-react'
import { DAY_NAMES } from '@/types'

interface ScheduleItem {
  dayOfWeek: number
  startTime: string
  endTime: string
}

interface DoctorProfile {
  specialty: string
  user: { name: string }
  schedules: ScheduleItem[]
}

export default function DoctorSchedulePage() {
  const [profile, setProfile] = useState<DoctorProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/doctor/profile')
      .then((r) => r.json())
      .then(setProfile)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-6 text-muted-foreground">Загрузка...</div>

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Моё расписание</h1>
        {profile && (
          <p className="text-muted-foreground mt-1">{profile.user.name} · {profile.specialty}</p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Рабочие дни
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!profile?.schedules?.length ? (
            <p className="text-center py-8 text-muted-foreground">Расписание не задано</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {profile.schedules.map((s, i) => (
                <div key={i} className="p-4 border rounded-lg flex items-center justify-between">
                  <span className="font-medium">{DAY_NAMES[s.dayOfWeek]}</span>
                  <Badge variant="outline">{s.startTime} – {s.endTime}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          Расписание управляется администратором. Для изменения обратитесь в админ-панель.
        </CardContent>
      </Card>
    </div>
  )
}
