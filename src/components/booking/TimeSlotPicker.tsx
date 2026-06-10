'use client'

import { Button } from '@/components/ui/button'

interface Props {
  slots: string[]
  selectedTime: string
  onSelect: (time: string) => void
}

export function TimeSlotPicker({ slots, selectedTime, onSelect }: Props) {
  if (slots.length === 0) {
    return <p className="text-sm text-muted-foreground">Нет свободных слотов на эту дату</p>
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map((slot) => (
        <Button
          key={slot}
          variant={selectedTime === slot ? 'default' : 'outline'}
          size="sm"
          onClick={() => onSelect(slot)}
        >
          {slot}
        </Button>
      ))}
    </div>
  )
}
