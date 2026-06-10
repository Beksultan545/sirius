'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { AppointmentTable } from '@/components/admin/AppointmentTable'
import { AppointmentWithRelations } from '@/types'

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentWithRelations[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchAppointments = useCallback(() => {
    setLoading(true)
    const url = statusFilter ? `/api/appointments?status=${statusFilter}` : '/api/appointments'
    fetch(url)
      .then((r) => r.json())
      .then((data) => setAppointments(data))
      .finally(() => setLoading(false))
  }, [statusFilter])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Управление записями</h1>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="">Все статусы</option>
          <option value="PENDING">Ожидание</option>
          <option value="CONFIRMED">Подтверждено</option>
          <option value="COMPLETED">Завершено</option>
          <option value="CANCELLED">Отменено</option>
        </Select>
      </div>

      <Card>
        <CardHeader><CardTitle>Записи</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Загрузка...</p>
          ) : (
            <AppointmentTable appointments={appointments} onUpdate={fetchAppointments} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
