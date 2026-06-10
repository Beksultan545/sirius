'use client'

import { useEffect, useState, useCallback } from 'react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import { AppointmentTreatmentForm } from '@/components/doctor/AppointmentTreatmentForm'
import { AppointmentWithRelations, STATUS_LABELS, STATUS_COLORS } from '@/types'

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentWithRelations[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchAppointments = useCallback(() => {
    setLoading(true)
    fetch('/api/appointments')
      .then((r) => r.json())
      .then(setAppointments)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const filtered = filter
    ? appointments.filter((a) => a.status === filter)
    : appointments

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Мои приёмы</h1>
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-44">
          <option value="">Все статусы</option>
          <option value="CONFIRMED">Подтверждено</option>
          <option value="COMPLETED">Завершено</option>
          <option value="CANCELLED">Отменено</option>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Записи пациентов ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Загрузка...</p>
          ) : filtered.length === 0 ? (
            <p className="text-center py-12 text-muted-foreground">Записей нет</p>
          ) : (
            <div className="space-y-4">
              {filtered.map((a) => (
                <div key={a.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{a.patient.name}</p>
                      <p className="text-sm text-muted-foreground">{a.patient.phone || a.patient.email}</p>
                      <p className="text-sm mt-1">
                        {format(new Date(a.date), 'd MMMM yyyy, HH:mm', { locale: ru })} · {a.service}
                      </p>
                      {a.notes && <p className="text-xs text-muted-foreground mt-1">Заметки: {a.notes}</p>}
                      {a.diagnosis && <p className="text-sm mt-2"><span className="font-medium">Диагноз:</span> {a.diagnosis}</p>}
                      {a.treatment && <p className="text-sm"><span className="font-medium">Лечение:</span> {a.treatment}</p>}
                      {a.price && <p className="text-sm font-medium text-primary">{a.price.toLocaleString()} ₸</p>}
                    </div>
                    <Badge className={STATUS_COLORS[a.status]}>{STATUS_LABELS[a.status]}</Badge>
                  </div>
                  <AppointmentTreatmentForm appointment={a} onUpdate={fetchAppointments} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
