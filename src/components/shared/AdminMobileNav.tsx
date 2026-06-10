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
  { href: '/admin/integrations', label: 'API', icon: Plug },
  { href: '/admin/infrastructure', label: 'Redis', icon: Server },
]

export function AdminMobileNav() {
  const pathname = usePathname()

  return (
    <nav className="md:hidden border-b bg-white overflow-x-auto">
      <div className="flex gap-1 p-2 min-w-max">
        {links.map((link) => {
          const Icon = link.icon
          const active = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground bg-muted/50'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {link.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
