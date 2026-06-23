'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { api } from '@/lib/api/client'

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', age: '', goal: '', phone: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  async function load() {
    try {
      const data = await api.get('/api/students')
      setStudents(data || [])
    } catch (e) { setError(e.message) }
  }

  useEffect(() => { load() }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/api/students', { ...form, age: Number(form.age) })
      setForm({ name: '', age: '', goal: '', phone: '', email: '', password: '' })
      setOpen(false)
      await load()
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Alunos</h1>
          <p className="mt-1 text-sm text-zinc-600">{students.length} aluno(s) cadastrado(s)</p>
        </div>
        <Button onClick={() => setOpen(true)}>+ Novo aluno</Button>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {students.map(s => (
          <Link key={s.id} href={`/alunos/${s.id}`}>
            <Card className="p-5 transition hover:border-emerald-300 hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-base font-semibold text-emerald-700">
                  {s.name[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{s.name}</p>
                  <p className="text-xs text-zinc-500">{s.age} anos · {s.goal}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
                <span>{s.workout_count} treinos</span>
                <span className="text-emerald-700">Ver perfil →</span>
              </div>
            </Card>
          </Link>
        ))}
        {students.length === 0 && (
          <Card className="p-8 text-center sm:col-span-2 lg:col-span-3">
            <p className="text-sm text-zinc-600">Você ainda não cadastrou nenhum aluno.</p>
          </Card>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Novo aluno</h2>
              <button onClick={() => setOpen(false)} className="text-zinc-500 hover:text-zinc-700">✕</button>
            </div>
            <p className="mt-1 text-sm text-zinc-600">
              O e-mail e a senha são o login do aluno na plataforma.
            </p>
            <form onSubmit={onSubmit} className="mt-4 space-y-4">
              <Input label="Nome" required value={form.name} onChange={e => set('name', e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Idade" type="number" min="1" max="119" required value={form.age} onChange={e => set('age', e.target.value)} />
                <Input label="Telefone" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
              <Input label="E-mail" type="email" required value={form.email} onChange={e => set('email', e.target.value)} />
              <Input label="Objetivo" required value={form.goal} onChange={e => set('goal', e.target.value)} />
              <Input
                label="Senha de acesso"
                type="password"
                required
                placeholder="Mín. 8 caracteres, com letra maiúscula e número"
                value={form.password}
                onChange={e => set('password', e.target.value)}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button type="submit" loading={loading}>Salvar</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
