'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Calendar, Users, Stethoscope, FileText, Plug, Server } from 'lucide-react'

const links = [
  { href: '/admin/dashboard', label: 'Обзор', icon: LayoutDashboard },
  { href: '/admin/appointments', label: 'Записи', icon: Calendar },
  { href: '/admin/patients', label: 'Пациенты', icon: Users },
  { href: '/admin/doctors', label: 'Врачи', icon: Stethoscope },
  { href: '/admin/reports', label: 'Есептер', icon: FileText },
  { href: '/admin/integrations', label: 'Интеграция', icon: Plug },
  { href: '/admin/infrastructure', label: 'Инфрақұрылым', icon: Server },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r bg-white min-h-[calc(100vh-4rem)] p-4 hidden md:block">
      <nav className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon
          const active = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
