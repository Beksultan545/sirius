import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatsCards } from '@/components/admin/StatsCards'
import { PlatformModules } from '@/components/admin/PlatformModules'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { STATUS_LABELS, STATUS_COLORS, asAppointmentStatus } from '@/types'

export default async function AdminDashboard() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [totalPatients, totalAppointments, todayAppointments, completedAppointments] = await Promise.all([
    prisma.user.count({ where: { role: 'PATIENT' } }),
    prisma.appointment.count(),
    prisma.appointment.count({
      where: {
        date: { gte: today, lt: tomorrow },
      },
    }),
    prisma.appointment.count({ where: { status: 'COMPLETED' } }),
  ])

  const recentAppointments = await prisma.appointment.findMany({
    take: 10,
    orderBy: { date: 'desc' },
    include: { patient: true, doctor: { include: { user: true } } },
  })

  const stats = [
    { title: 'Пациентов всего', value: totalPatients, color: 'text-blue-600' },
    { title: 'Записей всего', value: totalAppointments, color: 'text-green-600' },
    { title: 'Сегодня', value: todayAppointments, color: 'text-amber-600' },
    { title: 'Завершено', value: completedAppointments, color: 'text-purple-600' },
  ]

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Панель управления</h1>

      <StatsCards stats={stats} />

      <PlatformModules />

      <Card>
        <CardHeader><CardTitle>Последние записи</CardTitle></CardHeader>
        <CardContent>
          {recentAppointments.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">Записей пока нет</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2">Пациент</th>
                    <th className="text-left py-2">Врач</th>
                    <th className="text-left py-2">Услуга</th>
                    <th className="text-left py-2">Дата</th>
                    <th className="text-left py-2">Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((a) => (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="py-2">{a.patient.name}</td>
                      <td className="py-2">{a.doctor.user.name}</td>
                      <td className="py-2">{a.service}</td>
                      <td className="py-2">{format(new Date(a.date), 'd MMM HH:mm', { locale: ru })}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[asAppointmentStatus(a.status)]}`}>
                          {STATUS_LABELS[asAppointmentStatus(a.status)]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
