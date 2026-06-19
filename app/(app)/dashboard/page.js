'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import { api } from '@/lib/api/client'

const STAT_CARDS = [
  { key: 'students',  label: 'Alunos ativos',    tone: 'emerald' },
  { key: 'exercises', label: 'Exercícios',       tone: 'indigo'  },
  { key: 'workouts',  label: 'Treinos criados',  tone: 'amber'   },
]

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/dashboard').then(setData).catch(e => setError(e.message))
  }, [])

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-600">Visão geral do seu trabalho</p>
        </div>
        <Link
          href="/treinos"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-b from-emerald-500 to-emerald-600 px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 hover:from-emerald-500 hover:to-emerald-700"
        >
          + Montar treino
        </Link>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STAT_CARDS.map(s => (
          <Card key={s.key} className="p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{s.label}</p>
            <p className="mt-2 text-3xl font-bold text-zinc-900">
              {data ? data.stats[s.key] : '—'}
            </p>
            <div className={`mt-4 h-1 w-12 rounded-full bg-${s.tone}-500`} />
          </Card>
        ))}
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Alunos recentes</h2>
          <Link href="/alunos" className="text-sm font-medium text-emerald-700 hover:text-emerald-800">
            Ver todos →
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.recentStudents || []).map(s => (
            <Link key={s.id} href={`/alunos/${s.id}`}>
              <Card className="p-5 transition hover:border-emerald-300 hover:shadow-md">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700">
                    {s.name[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{s.name}</p>
                    <p className="text-xs text-zinc-500">{s.age} anos · {s.goal}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-zinc-500">{s.workout_count} treino(s) salvos</p>
              </Card>
            </Link>
          ))}
          {data && data.recentStudents.length === 0 && (
            <Card className="p-8 text-center sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-zinc-600">Nenhum aluno cadastrado ainda.</p>
              <Link
                href="/alunos"
                className="mt-3 inline-flex h-9 items-center rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Cadastrar primeiro aluno
              </Link>
            </Card>
          )}
        </div>
      </section>
    </div>
  )
}
