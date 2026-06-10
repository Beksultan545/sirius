'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User, Phone, Mail } from 'lucide-react'
import { AppointmentWithRelations } from '@/types'

interface PatientSummary {
  id: string
  name: string
  email: string
  phone: string | null
  visitCount: number
  lastVisit: string
  lastService: string
}

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<PatientSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/appointments')
      .then((r) => r.json())
      .then((appointments: AppointmentWithRelations[]) => {
        const map = new Map<string, PatientSummary>()
        for (const a of appointments) {
          const existing = map.get(a.patient.id)
          if (existing) {
            existing.visitCount++
            if (new Date(a.date) > new Date(existing.lastVisit)) {
              existing.lastVisit = a.date
              existing.lastService = a.service
            }
          } else {
            map.set(a.patient.id, {
              id: a.patient.id,
              name: a.patient.name,
              email: a.patient.email,
              phone: a.patient.phone,
              visitCount: 1,
              lastVisit: a.date,
              lastService: a.service,
            })
          }
        }
        setPatients(Array.from(map.values()).sort((a, b) => b.visitCount - a.visitCount))
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Мои пациенты</h1>

      <Card>
        <CardHeader>
          <CardTitle>Пациенты ({patients.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Загрузка...</p>
          ) : patients.length === 0 ? (
            <p className="text-center py-12 text-muted-foreground">Пациентов пока нет</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {patients.map((p) => (
                <div key={p.id} className="p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{p.name}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Mail className="h-3 w-3" />{p.email}
                      </div>
                      {p.phone && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />{p.phone}
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">{p.visitCount} визитов</Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(p.lastVisit), 'd MMM yyyy', { locale: ru })}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Последний: {p.lastService}</p>
                    </div>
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
