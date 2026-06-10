'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'react-hot-toast'
import { AIAssistant } from '@/components/booking/AIAssistant'
import { DoctorCard } from '@/components/booking/DoctorCard'
import { TimeSlotPicker } from '@/components/booking/TimeSlotPicker'
import { DoctorWithUser } from '@/types'
import { Badge } from '@/components/ui/badge'

const SERVICES = [
  'Осмотр и консультация',
  'Лечение кариеса',
  'Удаление зуба',
  'Чистка зубов',
  'Установка коронки',
  'Брекеты/консультация',
  'Детский осмотр',
  'Рентген',
]

export default function BookPage() {
  const router = useRouter()
  const [doctors, setDoctors] = useState<DoctorWithUser[]>([])
  const [filteredDoctors, setFilteredDoctors] = useState<DoctorWithUser[]>([])
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [selectedTime, setSelectedTime] = useState('')
  const [selectedService, setSelectedService] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [cacheInfo, setCacheInfo] = useState<{ doctors?: string; slots?: string }>({})

  useEffect(() => {
    fetch('/api/doctors')
      .then((r) => {
        setCacheInfo((c) => ({
          ...c,
          doctors: `${r.headers.get('X-Cache') || 'MISS'} · ${r.headers.get('X-Response-Time') || '?'}`,
        }))
        return r.json()
      })
      .then((data) => {
        setDoctors(data)
        setFilteredDoctors(data)
      })
  }, [])

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      setLoadingSlots(true)
      setSelectedTime('')
      fetch(`/api/slots?doctorId=${selectedDoctor}&date=${selectedDate}`)
        .then((r) => {
          setCacheInfo((c) => ({
            ...c,
            slots: `${r.headers.get('X-Cache') || 'MISS'} · ${r.headers.get('X-Response-Time') || '?'}`,
          }))
          return r.json()
        })
        .then((data) => setSlots(data))
        .finally(() => setLoadingSlots(false))
    }
  }, [selectedDoctor, selectedDate])

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime || !selectedService) {
      toast.error('Заполните все поля')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId: selectedDoctor,
          date: selectedDate,
          time: selectedTime,
          service: selectedService,
          notes,
        }),
      })
      if (res.ok) {
        toast.success('Запись оформлена!')
        router.push('/appointments')
      } else {
        toast.error('Ошибка при записи')
      }
    } finally {
      setLoading(false)
    }
  }

  const filterBySpecialty = (specialty: string) => {
    setFilteredDoctors(doctors.filter((d) => d.specialty === specialty))
    setSelectedDoctor('')
    setSelectedDate('')
    setSelectedTime('')
  }

  const minDate = new Date()
  minDate.setDate(minDate.getDate() + 1)
  const minDateStr = minDate.toISOString().split('T')[0]

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold">Записаться на приём</h1>
        {cacheInfo.doctors && (
          <Badge variant="outline" className="text-xs">
            Redis: {cacheInfo.doctors}
          </Badge>
        )}
      </div>

      <AIAssistant onSpecialtySelect={filterBySpecialty} />

      <Card>
        <CardHeader><CardTitle>1. Выберите врача</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {filteredDoctors.length === 0 ? (
            <p className="text-sm text-muted-foreground">Врачи не найдены</p>
          ) : (
            filteredDoctors.map((doc) => (
              <DoctorCard
                key={doc.id}
                doctor={doc}
                selected={selectedDoctor === doc.id}
                onSelect={setSelectedDoctor}
              />
            ))
          )}
        </CardContent>
      </Card>

      {selectedDoctor && (
        <Card>
          <CardHeader><CardTitle>2. Выберите дату</CardTitle></CardHeader>
          <CardContent>
            <Input
              type="date"
              min={minDateStr}
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                setSelectedTime('')
              }}
            />
          </CardContent>
        </Card>
      )}

      {selectedDate && (
        <Card>
          <CardHeader><CardTitle>3. Выберите время</CardTitle></CardHeader>
          <CardContent>
            {loadingSlots ? (
              <p className="text-sm text-muted-foreground">Загрузка слотов...</p>
            ) : (
              <TimeSlotPicker
                slots={slots}
                selectedTime={selectedTime}
                onSelect={setSelectedTime}
              />
            )}
          </CardContent>
        </Card>
      )}

      {selectedTime && (
        <Card>
          <CardHeader><CardTitle>4. Услуга и заметки</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Услуга</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {SERVICES.map((s) => (
                  <Button
                    key={s}
                    variant={selectedService === s ? 'default' : 'outline'}
                    size="sm"
                    className="text-xs h-auto py-2 text-left justify-start"
                    onClick={() => setSelectedService(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label>Заметки (необязательно)</Label>
              <Textarea
                placeholder="Опишите симптомы или пожелания..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {selectedService && (
        <Button className="w-full" size="lg" onClick={handleBook} disabled={loading}>
          {loading ? 'Оформляем...' : 'Подтвердить запись'}
        </Button>
      )}
    </div>
  )
}
