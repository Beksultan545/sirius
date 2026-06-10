'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PatientCard } from '@/components/admin/PatientCard'

interface Patient {
  id: string
  name: string
  email: string
  phone: string | null
  createdAt: string
  _count: { appointments: number }
}

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/patients')
      .then((r) => r.json())
      .then((data) => setPatients(data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Пациенты</h1>

      <Card>
        <CardHeader>
          <CardTitle>Все пациенты ({patients.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Загрузка...</p>
          ) : patients.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Пациентов пока нет</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {patients.map((p) => (
                <PatientCard key={p.id} patient={p} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
