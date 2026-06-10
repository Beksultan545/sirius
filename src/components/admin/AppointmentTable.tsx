'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { toast } from 'react-hot-toast'
import { Select } from '@/components/ui/select'
import { STATUS_LABELS, STATUS_COLORS } from '@/types'
import { AppointmentStatus } from '@/types'

interface Appointment {
  id: string
  date: string
  service: string
  status: AppointmentStatus
  patient: { name: string }
  doctor: { user: { name: string } }
}

interface Props {
  appointments: Appointment[]
  onUpdate?: () => void
}

export function AppointmentTable({ appointments, onUpdate }: Props) {
  const [loading, setLoading] = useState<string | null>(null)

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setLoading(id)
    try {
      const res = await fetch('/api/appointments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (res.ok) {
        toast.success('Статус обновлён')
        onUpdate?.()
      } else {
        toast.error('Ошибка обновления')
      }
    } finally {
      setLoading(null)
    }
  }

  if (appointments.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Записей не найдено</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-muted-foreground">
            <th className="text-left py-2 px-2">Пациент</th>
            <th className="text-left py-2 px-2">Врач</th>
            <th className="text-left py-2 px-2">Услуга</th>
            <th className="text-left py-2 px-2">Дата</th>
            <th className="text-left py-2 px-2">Статус</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id} className="border-b last:border-0">
              <td className="py-2 px-2">{a.patient.name}</td>
              <td className="py-2 px-2">{a.doctor.user.name}</td>
              <td className="py-2 px-2">{a.service}</td>
              <td className="py-2 px-2">{format(new Date(a.date), 'd MMM yyyy HH:mm', { locale: ru })}</td>
              <td className="py-2 px-2">
                {onUpdate ? (
                  <Select
                    value={a.status}
                    disabled={loading === a.id}
                    onChange={(e) => updateStatus(a.id, e.target.value as AppointmentStatus)}
                    className="w-36 h-8"
                  >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </Select>
                ) : (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>
                    {STATUS_LABELS[a.status]}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
