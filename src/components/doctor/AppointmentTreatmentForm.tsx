'use client'

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { AppointmentStatus, STATUS_LABELS } from '@/types'

interface Appointment {
  id: string
  service: string
  status: AppointmentStatus
  diagnosis: string | null
  treatment: string | null
  price: number | null
  patient: { name: string }
}

interface Props {
  appointment: Appointment
  onUpdate: () => void
}

export function AppointmentTreatmentForm({ appointment, onUpdate }: Props) {
  const [status, setStatus] = useState(appointment.status)
  const [diagnosis, setDiagnosis] = useState(appointment.diagnosis || '')
  const [treatment, setTreatment] = useState(appointment.treatment || '')
  const [price, setPrice] = useState(appointment.price?.toString() || '')
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const save = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/appointments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: appointment.id,
          status,
          diagnosis: diagnosis || undefined,
          treatment: treatment || undefined,
          price: price ? parseFloat(price) : undefined,
        }),
      })
      if (res.ok) {
        toast.success('Сохранено')
        onUpdate()
        setExpanded(false)
      } else {
        toast.error('Ошибка сохранения')
      }
    } finally {
      setLoading(false)
    }
  }

  if (!expanded) {
    return (
      <Button size="sm" variant="outline" onClick={() => setExpanded(true)}>
        {appointment.status === 'COMPLETED' ? 'Редактировать' : 'Заполнить приём'}
      </Button>
    )
  }

  return (
    <div className="mt-3 p-4 border rounded-lg bg-muted/30 space-y-3">
      <p className="text-sm font-medium">Приём: {appointment.patient.name}</p>
      <div>
        <Label>Статус</Label>
        <Select value={status} onChange={(e) => setStatus(e.target.value as AppointmentStatus)} className="mt-1">
          {Object.entries(STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </Select>
      </div>
      <div>
        <Label>Диагноз</Label>
        <Input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Кариес, пульпит..." className="mt-1" />
      </div>
      <div>
        <Label>Лечение</Label>
        <Textarea value={treatment} onChange={(e) => setTreatment(e.target.value)} placeholder="Проведённое лечение..." className="mt-1" />
      </div>
      <div>
        <Label>Стоимость (₸)</Label>
        <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="15000" className="mt-1" />
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={save} disabled={loading}>
          {loading ? 'Сохранение...' : 'Сохранить'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setExpanded(false)}>Отмена</Button>
      </div>
    </div>
  )
}
