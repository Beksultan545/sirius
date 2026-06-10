import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname
    const role = token?.role

    if (path.startsWith('/admin') && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    if (path.startsWith('/doctor') && role !== 'DOCTOR') {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    if (
      (path.startsWith('/dashboard') ||
        path.startsWith('/book') ||
        path.startsWith('/appointments') ||
        path.startsWith('/history')) &&
      role !== 'PATIENT'
    ) {
      if (role === 'ADMIN') return NextResponse.redirect(new URL('/admin/dashboard', req.url))
      if (role === 'DOCTOR') return NextResponse.redirect(new URL('/doctor/dashboard', req.url))
      return NextResponse.redirect(new URL('/login', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname
        const protectedPaths = ['/dashboard', '/book', '/appointments', '/history', '/admin', '/doctor']
        const isProtected = protectedPaths.some((p) => path.startsWith(p))
        if (!isProtected) return true
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/book/:path*',
    '/appointments/:path*',
    '/history/:path*',
    '/admin/:path*',
    '/doctor/:path*',
  ],
}
