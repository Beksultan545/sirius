import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star } from 'lucide-react'
import { DAY_NAMES } from '@/types'

export default async function AdminDoctorsPage() {
  const doctors = await prisma.doctor.findMany({
    include: {
      user: { select: { name: true, email: true } },
      schedules: { where: { isActive: true }, orderBy: { dayOfWeek: 'asc' } },
      _count: { select: { appointments: true } },
    },
  })

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Врачи</h1>

      <div className="grid gap-6">
        {doctors.map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                    {doc.user.name[0]}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{doc.user.name}</CardTitle>
                    <Badge variant="secondary">{doc.specialty}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{doc.rating.toFixed(1)}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {doc.bio && <p className="text-sm text-muted-foreground">{doc.bio}</p>}
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>{doc.experience} лет опыта</span>
                <span>{doc._count.appointments} записей</span>
                <span>{doc.user.email}</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Расписание:</p>
                <div className="flex flex-wrap gap-2">
                  {doc.schedules.map((s) => (
                    <Badge key={s.id} variant="outline" className="text-xs">
                      {DAY_NAMES[s.dayOfWeek]} {s.startTime}–{s.endTime}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
