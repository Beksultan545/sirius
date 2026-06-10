'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Calendar, Clock, Users } from 'lucide-react'

const links = [
  { href: '/doctor/dashboard', label: 'Обзор', icon: LayoutDashboard },
  { href: '/doctor/appointments', label: 'Приёмы', icon: Calendar },
  { href: '/doctor/schedule', label: 'Расписание', icon: Clock },
  { href: '/doctor/patients', label: 'Пациенты', icon: Users },
]

export function DoctorSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r bg-white min-h-[calc(100vh-4rem)] p-4 hidden md:block">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-3">
        Кабинет врача
      </p>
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
