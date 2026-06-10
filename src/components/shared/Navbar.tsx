'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Stethoscope, LogOut, User } from 'lucide-react'

export function Navbar() {
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary">
          <Stethoscope className="h-6 w-6" />
          <span>DentalCare</span>
        </Link>

        <nav className="flex items-center gap-4">
          {session ? (
            <>
              {session.user.role === 'ADMIN' ? (
                <>
                  <Link href="/admin/dashboard" className="text-sm text-muted-foreground hover:text-primary">
                    Админ
                  </Link>
                  <Link href="/admin/reports" className="text-sm text-muted-foreground hover:text-primary hidden sm:inline">
                    Есептер
                  </Link>
                  <Link href="/admin/integrations" className="text-sm text-muted-foreground hover:text-primary hidden sm:inline">
                    API
                  </Link>
                  <Link href="/admin/infrastructure" className="text-sm text-muted-foreground hover:text-primary hidden sm:inline">
                    Redis
                  </Link>
                </>
              ) : session.user.role === 'DOCTOR' ? (
                <>
                  <Link href="/doctor/dashboard" className="text-sm text-muted-foreground hover:text-primary">
                    Кабинет
                  </Link>
                  <Link href="/doctor/appointments" className="text-sm text-muted-foreground hover:text-primary">
                    Приёмы
                  </Link>
                  <Link href="/doctor/schedule" className="text-sm text-muted-foreground hover:text-primary hidden sm:inline">
                    Расписание
                  </Link>
                  <Link href="/doctor/patients" className="text-sm text-muted-foreground hover:text-primary hidden sm:inline">
                    Пациенты
                  </Link>
                </>
              ) : session.user.role === 'PATIENT' ? (
                <>
                  <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-primary">
                    Кабинет
                  </Link>
                  <Link href="/book" className="text-sm text-muted-foreground hover:text-primary">
                    Записаться
                  </Link>
                  <Link href="/appointments" className="text-sm text-muted-foreground hover:text-primary">
                    Записи
                  </Link>
                </>
              ) : null}
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{session.user.name}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: '/' })}>
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">Войти</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Регистрация</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
