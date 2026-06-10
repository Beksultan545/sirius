import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Stethoscope, Calendar, Shield, Clock, Server, Zap, Plug } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const features = [
  {
    icon: Calendar,
    title: 'Онлайн-запись',
    description: 'Выберите врача, дату и время — без звонков и ожидания',
  },
  {
    icon: Stethoscope,
    title: 'Опытные врачи',
    description: 'Терапевты, хирурги, ортодонты и детские стоматологи',
  },
  {
    icon: Shield,
    title: 'Безопасность',
    description: 'Современное оборудование и стерильные условия',
  },
  {
    icon: Clock,
    title: 'Удобное время',
    description: 'Работаем пн–пт с 9:00 до 18:00',
  },
]

export default function HomePage() {
  return (
    <div>
      <section className="bg-gradient-to-b from-primary/10 to-background py-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Ваша улыбка — наша забота
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Современная стоматологическая клиника с онлайн-записью.
            Выберите специалиста и запишитесь на приём за пару минут.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">Записаться</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">Войти в кабинет</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">Почему выбирают нас</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => {
              const Icon = f.icon
              return (
                <Card key={f.title}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">{f.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 border-t">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <Badge className="mb-3">Enterprise Platform v2.0</Badge>
            <h2 className="text-2xl font-bold">Платформа мүмкіндіктері</h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Redis кэш, фондық тапсырмалар, сыртқы API — админ панелінде
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-5 text-center">
                <Zap className="h-8 w-8 mx-auto text-amber-500 mb-2" />
                <p className="font-semibold text-sm">Redis кэш</p>
                <p className="text-xs text-muted-foreground mt-1">API 98% жылдамдау</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <Server className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                <p className="font-semibold text-sm">BullMQ Jobs</p>
                <p className="text-xs text-muted-foreground mt-1">PDF/Excel + Email</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <Plug className="h-8 w-8 mx-auto text-green-500 mb-2" />
                <p className="font-semibold text-sm">Odoo + Webhook</p>
                <p className="text-xs text-muted-foreground mt-1">Сыртқы интеграция</p>
              </CardContent>
            </Card>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6">
            Админ: <strong>admin@dental.kz</strong> / admin123 → Админ панель
          </p>
        </div>
      </section>

      <section className="bg-primary/5 py-16 px-4">
        <div className="container mx-auto text-center max-w-2xl">
          <h2 className="text-2xl font-bold mb-4">Готовы к визиту?</h2>
          <p className="text-muted-foreground mb-6">
            Зарегистрируйтесь и запишитесь на приём прямо сейчас
          </p>
          <Link href="/book">
            <Button size="lg">Записаться на приём</Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
