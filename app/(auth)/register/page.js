'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', cref: '' })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)

  function set(k, v) {
    setForm(prev => ({ ...prev, [k]: v }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const json = await res.json()
      if (!res.ok) {
        setFieldErrors(json?.error?.details || {})
        throw new Error(json?.error?.message || 'Falha ao criar conta')
      }
      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/30">
        <h1 className="text-2xl font-bold tracking-tight">Criar sua conta</h1>
        <p className="mt-1 text-sm text-zinc-600">Comece grátis. Sem cartão de crédito.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <Input
            label="Nome completo"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={e => set('fullName', e.target.value)}
            error={fieldErrors.fullName?.[0]}
          />
          <Input
            label="E-mail"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={e => set('email', e.target.value)}
            error={fieldErrors.email?.[0]}
          />
          <Input
            label="CREF (opcional)"
            placeholder="000000-G/UF"
            value={form.cref}
            onChange={e => set('cref', e.target.value)}
            error={fieldErrors.cref?.[0]}
          />
          <Input
            label="Senha"
            type="password"
            autoComplete="new-password"
            required
            value={form.password}
            onChange={e => set('password', e.target.value)}
            error={fieldErrors.password?.[0]}
          />
          <p className="text-xs text-zinc-500">
            Mínimo 8 caracteres, com letra maiúscula, minúscula e número.
          </p>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" loading={loading} className="w-full">
            Criar conta
          </Button>

          <p className="text-center text-xs text-zinc-500">
            Ao criar a conta você concorda com nossos Termos e Política de Privacidade.
          </p>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          Já tem conta?{' '}
          <Link href="/login" className="font-medium text-emerald-700 hover:text-emerald-800">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}
