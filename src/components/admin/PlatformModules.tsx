import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, Plug, Server, ArrowRight } from 'lucide-react'

const modules = [
  {
    href: '/admin/reports',
    icon: FileText,
    title: 'Есептер (3-апта)',
    badge: 'BullMQ',
    description: 'PDF/Excel есептер және жаппай email — фондық режимде',
    color: 'bg-blue-50 border-blue-200',
    iconColor: 'text-blue-600',
  },
  {
    href: '/admin/integrations',
    icon: Plug,
    title: 'Интеграция (4-апта)',
    badge: 'Odoo + Webhook',
    description: 'Сыртқы API синхрондау, төлем webhook, қате өңдеу',
    color: 'bg-green-50 border-green-200',
    iconColor: 'text-green-600',
  },
  {
    href: '/admin/infrastructure',
    icon: Server,
    title: 'Инфрақұрылым (2-апта)',
    badge: 'Redis',
    description: 'Кэш бенчмарк, Docker, дерекқор оңтайландыру',
    color: 'bg-amber-50 border-amber-200',
    iconColor: 'text-amber-600',
  },
]

export function PlatformModules() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Жаңа платформа модульдері</h2>
        <Badge variant="secondary">4 апта курсы</Badge>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {modules.map((m) => {
          const Icon = m.icon
          return (
            <Link key={m.href} href={m.href}>
              <Card className={`h-full transition-all hover:shadow-md hover:scale-[1.02] ${m.color}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Icon className={`h-6 w-6 ${m.iconColor}`} />
                    <Badge variant="outline" className="text-xs">{m.badge}</Badge>
                  </div>
                  <p className="font-semibold text-sm">{m.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{m.description}</p>
                  <div className="flex items-center gap-1 text-xs text-primary mt-3 font-medium">
                    Ашу <ArrowRight className="h-3 w-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
