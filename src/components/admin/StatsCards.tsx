import { Card, CardContent } from '@/components/ui/card'

interface Stat {
  title: string
  value: number
  color: string
}

interface Props {
  stats: Stat[]
}

export function StatsCards({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((s) => (
        <Card key={s.title}>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{s.title}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
