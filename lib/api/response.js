import { NextResponse } from 'next/server'

export function ok(data, init = {}) {
  return NextResponse.json({ data }, { status: 200, ...init })
}

export function created(data) {
  return NextResponse.json({ data }, { status: 201 })
}

export function noContent() {
  return new NextResponse(null, { status: 204 })
}

export function badRequest(message, details) {
  return NextResponse.json({ error: { message, details } }, { status: 400 })
}

export function unauthorized(message = 'Não autenticado') {
  return NextResponse.json({ error: { message } }, { status: 401 })
}

export function forbidden(message = 'Acesso negado') {
  return NextResponse.json({ error: { message } }, { status: 403 })
}

export function notFound(message = 'Recurso não encontrado') {
  return NextResponse.json({ error: { message } }, { status: 404 })
}

export function conflict(message) {
  return NextResponse.json({ error: { message } }, { status: 409 })
}

export function serverError(message = 'Erro interno') {
  return NextResponse.json({ error: { message } }, { status: 500 })
}

/**
 * Wraps a Route Handler. Catches thrown errors and maps them to JSON responses.
 * Never leaks internal error details in production.
 */
export function withErrorHandling(handler) {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx)
    } catch (err) {
      if (err?.status === 401) return unauthorized(err.message)
      if (err?.status === 403) return forbidden(err.message)
      if (err?.status === 404) return notFound(err.message)
      if (err?.code === '23505') return conflict('E-mail já cadastrado')
      if (err?.name === 'ZodError') {
        return badRequest('Dados inválidos', err.flatten().fieldErrors)
      }
      console.error('[api] unhandled error:', err)
      const expose = process.env.NODE_ENV !== 'production'
      return serverError(expose ? String(err?.message || err) : 'Erro interno')
    }
  }
}
