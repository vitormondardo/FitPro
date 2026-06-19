'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { api } from '@/lib/api/client'

export default function WorkoutBuilderPage() {
  const router = useRouter()
  const [students, setStudents] = useState([])
  const [exercises, setExercises] = useState([])
  const [studentId, setStudentId] = useState('')
  const [name, setName] = useState('')
  const [items, setItems] = useState([])
  const [picker, setPicker] = useState({ exerciseId: '', sets: 4, reps: 12 })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    Promise.all([api.get('/api/students'), api.get('/api/exercises')])
      .then(([s, e]) => { setStudents(s || []); setExercises(e || []) })
      .catch(err => setError(err.message))
  }, [])

  function addItem() {
    const ex = exercises.find(e => e.id === picker.exerciseId)
    if (!ex) return
    setItems(prev => [...prev, {
      exerciseId: ex.id,
      name:       ex.name,
      sets:       Number(picker.sets),
      reps:       Number(picker.reps),
    }])
    setPicker({ exerciseId: '', sets: 4, reps: 12 })
  }

  function removeItem(idx) {
    setItems(prev => prev.filter((_, i) => i !== idx))
  }

  async function save() {
    setError(''); setSuccess('')
    if (!studentId || !name.trim() || items.length === 0) {
      setError('Selecione um aluno, nome e ao menos um exercício')
      return
    }
    setLoading(true)
    try {
      await api.post('/api/workouts', { studentId, name, items })
      setSuccess('Treino salvo!')
      setName(''); setItems([])
      setTimeout(() => router.push(`/alunos/${studentId}`), 800)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const selectedStudent = students.find(s => s.id === studentId)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Montar treino</h1>
        <p className="mt-1 text-sm text-zinc-600">Combine exercícios da biblioteca em uma ficha completa</p>
      </header>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</div>}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700">Aluno</label>
              <select
                value={studentId}
                onChange={e => setStudentId(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="">Selecione...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <Input label="Nome do treino" placeholder="Ex: Treino A — Membros inferiores" value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div className="border-t border-zinc-100 pt-5">
            <p className="text-sm font-medium">Adicionar exercício</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
              <select
                value={picker.exerciseId}
                onChange={e => setPicker(p => ({ ...p, exerciseId: e.target.value }))}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="">Exercício...</option>
                {exercises.map(ex => <option key={ex.id} value={ex.id}>{ex.name} — {ex.muscleGroup}</option>)}
              </select>
              <Input type="number" min="1" max="99" placeholder="Séries" value={picker.sets} onChange={e => setPicker(p => ({ ...p, sets: e.target.value }))} />
              <Input type="number" min="1" max="999" placeholder="Reps" value={picker.reps} onChange={e => setPicker(p => ({ ...p, reps: e.target.value }))} />
              <Button type="button" onClick={addItem} disabled={!picker.exerciseId}>Adicionar</Button>
            </div>
          </div>

          {items.length > 0 && (
            <div className="border-t border-zinc-100 pt-5">
              <p className="text-sm font-medium">Exercícios no treino</p>
              <ul className="mt-3 space-y-2">
                {items.map((it, idx) => (
                  <li key={idx} className="flex items-center gap-3 rounded-lg border border-zinc-100 bg-zinc-50 p-3">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-600 text-xs font-semibold text-white">{idx + 1}</span>
                    <span className="flex-1 text-sm">{it.name}</span>
                    <span className="text-xs text-zinc-500">{it.sets} × {it.reps}</span>
                    <button onClick={() => removeItem(idx)} className="text-xs text-red-600 hover:text-red-700">Remover</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <Card className="p-6 lg:sticky lg:top-6 lg:self-start">
          <h3 className="text-sm font-semibold text-zinc-500 uppercase">Resumo</h3>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <p className="text-xs text-zinc-500">Aluno</p>
              <p className="font-medium">{selectedStudent?.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Treino</p>
              <p className="font-medium">{name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Exercícios</p>
              <p className="font-medium">{items.length}</p>
            </div>
          </div>
          <Button onClick={save} loading={loading} className="mt-6 w-full" size="lg">
            Salvar treino
          </Button>
        </Card>
      </div>
    </div>
  )
}
