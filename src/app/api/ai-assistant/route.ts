import { NextRequest, NextResponse } from 'next/server'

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

export async function POST(req: NextRequest) {
  const { message } = await req.json()
  const lower = (message as string).toLowerCase()

  let specialty = 'Терапевт'
  for (const [keyword, specialties] of Object.entries(SYMPTOM_MAP)) {
    if (lower.includes(keyword)) {
      specialty = specialties[0]
      break
    }
  }

  return NextResponse.json({ specialty, message: `Рекомендую обратиться к ${specialty}у` })
}
