'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

const SYMPTOM_MAP: Record<string, string[]> = {
  'болит зуб': ['Терапевт', 'Хирург'],
  'кариес': ['Терапевт'],
  'брекеты': ['Ортодонт'],
  'имплант': ['Хирург'],
  'ребенок': ['Детский стоматолог'],
  'удалить': ['Хирург'],
  'исправить прикус': ['Ортодонт'],
  'чистка': ['Терапевт'],
}

interface Props {
  onSpecialtySelect: (specialty: string) => void
}

export function AIAssistant({ onSpecialtySelect }: Props) {
  const [message, setMessage] = useState('')
  const [suggestion, setSuggestion] = useState<string | null>(null)
  const [asked, setAsked] = useState(false)

  const analyze = () => {
    const lower = message.toLowerCase()
    let found: string | null = null
    for (const [keyword, specialties] of Object.entries(SYMPTOM_MAP)) {
      if (lower.includes(keyword)) {
        found = specialties[0]
        break
      }
    }
    setSuggestion(found || 'Терапевт')
    setAsked(true)
  }

  return (
    <Card className="p-4 border-dashed border-2 border-primary/30 bg-primary/5">
      <p className="text-sm font-medium mb-2">Не знаете к какому врачу?</p>
      <p className="text-xs text-muted-foreground mb-3">Опишите проблему — я порекомендую специалиста</p>
      <div className="flex gap-2">
        <Input
          placeholder="Например: болит зуб снизу..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && analyze()}
        />
        <Button size="sm" onClick={analyze}>Найти</Button>
      </div>
      {asked && suggestion && (
        <div className="mt-3 p-3 bg-background rounded-lg border">
          <p className="text-sm">
            Рекомендую: <span className="font-semibold text-primary">{suggestion}</span>
          </p>
          <Button size="sm" variant="outline" className="mt-2" onClick={() => onSpecialtySelect(suggestion)}>
            Показать {suggestion}ов
          </Button>
        </div>
      )}
    </Card>
  )
}
