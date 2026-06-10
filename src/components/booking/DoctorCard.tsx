'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star } from 'lucide-react'

interface Doctor {
  id: string
  specialty: string
  experience: number
  rating: number
  bio: string | null
  user: { name: string }
}

interface Props {
  doctor: Doctor
  selected: boolean
  onSelect: (id: string) => void
}

export function DoctorCard({ doctor, selected, onSelect }: Props) {
  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${selected ? 'ring-2 ring-primary' : ''}`}
      onClick={() => onSelect(doctor.id)}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
            {doctor.user.name[0]}
          </div>
          <div className="flex-1">
            <p className="font-semibold">{doctor.user.name}</p>
            <Badge variant="secondary" className="text-xs mt-0.5">{doctor.specialty}</Badge>
            <p className="text-xs text-muted-foreground mt-1">{doctor.experience} лет опыта</p>
            {doctor.bio && <p className="text-xs text-muted-foreground mt-1">{doctor.bio}</p>}
            <div className="flex items-center gap-1 mt-2">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-medium">{doctor.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
