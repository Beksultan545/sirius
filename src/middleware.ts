import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    if (path.startsWith('/admin') && token?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    if (
      (path.startsWith('/dashboard') ||
        path.startsWith('/book') ||
        path.startsWith('/appointments') ||
        path.startsWith('/history')) &&
      token?.role !== 'PATIENT'
    ) {
      if (token?.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin/dashboard', req.url))
      }
      return NextResponse.redirect(new URL('/login', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname
        const protectedPaths = ['/dashboard', '/book', '/appointments', '/history', '/admin']
        const isProtected = protectedPaths.some((p) => path.startsWith(p))
        if (!isProtected) return true
        return !!token
      },
    },
  }
)

export const config = {
  matcher: ['/dashboard/:path*', '/book/:path*', '/appointments/:path*', '/history/:path*', '/admin/:path*'],
}
