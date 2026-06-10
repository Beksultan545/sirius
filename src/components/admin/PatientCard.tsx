import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User, Phone, Mail } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface Patient {
  id: string
  name: string
  email: string
  phone: string | null
  createdAt: string
  _count?: { appointments: number }
}

interface Props {
  patient: Patient
}

export function PatientCard({ patient }: Props) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <p className="font-semibold">{patient.name}</p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Mail className="h-3 w-3" />
              {patient.email}
            </div>
            {patient.phone && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Phone className="h-3 w-3" />
                {patient.phone}
              </div>
            )}
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">
                {patient._count?.appointments ?? 0} записей
              </Badge>
              <span className="text-xs text-muted-foreground">
                с {format(new Date(patient.createdAt), 'd MMM yyyy', { locale: ru })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
