'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { api } from '@/lib/api/client'

export default function StudentDetailPage() {
  const { id } = useParams()
  const [student, setStudent] = useState(null)
  const [error, setError] = useState('')
  const [note, setNote] = useState({ date: new Date().toISOString().slice(0, 10), text: '' })
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      setStudent(await api.get(`/api/students/${id}`))
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [id])

  async function addNote(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(`/api/students/${id}/notes`, note)
      setNote({ date: new Date().toISOString().slice(0, 10), text: '' })
      await load()
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  if (error) return <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
  if (!student) return <p className="text-sm text-zinc-500">Carregando...</p>

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-xl font-bold text-emerald-700">
            {student.name[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{student.name}</h1>
            <p className="mt-1 text-sm text-zinc-600">{student.age} anos · {student.goal}</p>
            {student.phone && <p className="text-xs text-zinc-500">{student.phone}</p>}
          </div>
        </div>
        <Link href="/treinos" className="inline-flex h-10 items-center rounded-lg bg-gradient-to-b from-emerald-500 to-emerald-600 px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 hover:from-emerald-500 hover:to-emerald-700">
          + Novo treino
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Notes */}
        <Card className="p-6">
          <h2 className="text-base font-semibold">Evolução</h2>
          <form onSubmit={addNote} className="mt-4 space-y-3">
            <Input type="date" label="Data" value={note.date} onChange={e => setNote(n => ({ ...n, date: e.target.value }))} required />
            <div>
              <label className="block text-sm font-medium text-zinc-700">Observações</label>
              <textarea
                value={note.text}
                onChange={e => setNote(n => ({ ...n, text: e.target.value }))}
                rows={3}
                required
                maxLength={2000}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <Button type="submit" size="sm" loading={saving}>Adicionar nota</Button>
          </form>

          <ul className="mt-6 space-y-3">
            {student.notes.map(n => (
              <li key={n.id} className="rounded-lg border border-zinc-100 bg-zinc-50 p-3 text-sm">
                <p className="text-xs font-medium text-emerald-700">{n.date}</p>
                <p className="mt-1 text-zinc-700 whitespace-pre-wrap">{n.text}</p>
              </li>
            ))}
            {student.notes.length === 0 && <p className="text-xs text-zinc-500">Nenhuma observação registrada.</p>}
          </ul>
        </Card>

        {/* Workouts */}
        <Card className="p-6">
          <h2 className="text-base font-semibold">Treinos salvos</h2>
          <ul className="mt-4 space-y-3">
            {student.workouts.map(w => (
              <li key={w.id} className="rounded-lg border border-zinc-100 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{w.name}</p>
                  <p className="text-xs text-zinc-500">{w.date}</p>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-zinc-700">
                  {w.items.map(item => (
                    <li key={item.id} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span className="flex-1">{item.name}</span>
                      <span className="text-zinc-500">{item.sets} × {item.reps}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            {student.workouts.length === 0 && (
              <p className="text-xs text-zinc-500">Nenhum treino salvo ainda.</p>
            )}
          </ul>
        </Card>
      </div>
    </div>
  )
}
