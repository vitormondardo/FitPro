'use client'

import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { api } from '@/lib/api/client'

export default function ExercisesPage() {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ name: '', muscleGroup: '', description: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function load() {
    try { setList(await api.get('/api/exercises') || []) }
    catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/api/exercises', form)
      setForm({ name: '', muscleGroup: '', description: '' })
      await load()
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Biblioteca de exercícios</h1>
        <p className="mt-1 text-sm text-zinc-600">{list.length} exercício(s) cadastrados</p>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <Card className="p-6 lg:sticky lg:top-6 lg:self-start">
          <h2 className="text-base font-semibold">Adicionar exercício</h2>
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <Input label="Nome" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input label="Grupo muscular" required value={form.muscleGroup} onChange={e => setForm(f => ({ ...f, muscleGroup: e.target.value }))} />
            <div>
              <label className="block text-sm font-medium text-zinc-700">Descrição (opcional)</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
                maxLength={2000}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">Adicionar</Button>
          </form>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2">
          {list.map(ex => (
            <Card key={ex.id} className="p-4">
              <p className="font-medium">{ex.name}</p>
              <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                {ex.muscleGroup}
              </span>
              {ex.description && <p className="mt-2 text-xs text-zinc-600">{ex.description}</p>}
            </Card>
          ))}
          {list.length === 0 && (
            <Card className="p-6 text-center text-sm text-zinc-600 sm:col-span-2">
              Nenhum exercício cadastrado.
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
