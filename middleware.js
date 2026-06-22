import { NextResponse } from 'next/server'

const PROTECTED_PREFIXES = ['/dashboard', '/alunos', '/exercicios', '/treinos']
const AUTH_ONLY_PREFIXES = ['/login', '/register']
const ACCESS_COOKIE = 'fitpro_access'

const STUDENT_PROTECTED_PREFIXES = ['/aluno/blog']
const STUDENT_AUTH_ONLY_PREFIXES = ['/aluno/login']
const STUDENT_ACCESS_COOKIE = 'fitpro_student_access'

export function middleware(req) {
  const { pathname } = req.nextUrl
  const hasSession = Boolean(req.cookies.get(ACCESS_COOKIE)?.value)
  const hasStudentSession = Boolean(req.cookies.get(STUDENT_ACCESS_COOKIE)?.value)

  // Redirect unauthenticated users away from protected pages
  if (PROTECTED_PREFIXES.some(p => pathname.startsWith(p)) && !hasSession) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', pathname)
    return withSecurityHeaders(NextResponse.redirect(url))
  }

  // Redirect already-logged-in users away from login/register
  if (AUTH_ONLY_PREFIXES.includes(pathname) && hasSession) {
    const url = req.nextUrl.clone()
    url.pathname = '/dashboard'
    return withSecurityHeaders(NextResponse.redirect(url))
  }

  // Same as above, for the student blog
  if (STUDENT_PROTECTED_PREFIXES.some(p => pathname.startsWith(p)) && !hasStudentSession) {
    const url = req.nextUrl.clone()
    url.pathname = '/aluno/login'
    return withSecurityHeaders(NextResponse.redirect(url))
  }

  if (STUDENT_AUTH_ONLY_PREFIXES.includes(pathname) && hasStudentSession) {
    const url = req.nextUrl.clone()
    url.pathname = '/aluno/blog'
    return withSecurityHeaders(NextResponse.redirect(url))
  }

  return withSecurityHeaders(NextResponse.next())
}

function withSecurityHeaders(res) {
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.headers.set(
    'Strict-Transport-Security',
    'max-age=63072000; includeSubDomains; preload'
  )
  res.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",  // Next.js + Tailwind JIT
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ')
  )
  return res
}

export const config = {
  matcher: [
    // Everything except static assets and Next.js internals
    '/((?!_next/static|_next/image|favicon.ico|api/auth/refresh|api/student-auth/refresh).*)',
  ],
}
