import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'kaliva185-default-secret-change-in-production'
)

const publicApiRoutes = [
  '/api/admin/login',
  '/api/availability',
  '/api/health',
  '/api/bookings',
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Public routes that need no auth
  if (pathname === '/admin-login' || pathname.startsWith('/admin-login')) {
    return NextResponse.next()
  }

  if (pathname.startsWith('/api/')) {
    // Public API routes
    if (publicApiRoutes.some(r => pathname === r || pathname.startsWith(r + '/'))) {
      return NextResponse.next()
    }

    // Protected API routes
    const authHeader = request.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized — missing token' }, { status: 401 })
    }

    try {
      const token = authHeader.split(' ')[1]
      const { payload } = await jwtVerify(token, JWT_SECRET)

      if (pathname.startsWith('/api/admin/') && payload.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Forbidden — admin access required' }, { status: 403 })
      }

      const reqHeaders = new Headers(request.headers)
      reqHeaders.set('x-user-id', String(payload.sub || ''))
      reqHeaders.set('x-user-role', String(payload.role || ''))
      return NextResponse.next({
        request: new Request(request.url, { headers: reqHeaders, method: request.method }),
      })
    } catch {
      return NextResponse.json({ error: 'Unauthorized — invalid or expired token' }, { status: 401 })
    }
  }

  // Page routes — only protect admin dashboard
  if (pathname.startsWith('/admin/dashboard')) {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      const loginUrl = new URL('/admin-login', request.url)
      return NextResponse.redirect(loginUrl)
    }
    try {
      const token = authHeader.split(' ')[1]
      const { payload } = await jwtVerify(token, JWT_SECRET)
      if (payload.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/admin-login', request.url))
      }
      return NextResponse.next()
    } catch {
      return NextResponse.redirect(new URL('/admin-login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*', '/admin-login', '/admin/dashboard/:path*', '/admin/dashboard'],
}
