"use client";

import Link from "next/link";
import { useFitProStore } from "@/lib/useFitProStore";

function StatCard({ label, value, tone }) {
  const tones = {
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
    indigo: "border-indigo-200 bg-indigo-50 text-indigo-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700"
  };

  return (
    <div className={`rounded-md border p-5 ${tones[tone]}`}>
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-3 text-4xl font-black text-zinc-950">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { stats, students, isReady } = useFitProStore();

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase text-emerald-700">MVP FitPro</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-zinc-950">
            Painel do personal
          </h1>
          <p className="mt-2 max-w-2xl text-zinc-600">
            Gerencie alunos, biblioteca de exercicios e treinos usando dados salvos no
            navegador.
          </p>
        </div>
        <Link
          href="/treinos"
          className="rounded-md bg-zinc-950 px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-zinc-800"
        >
          Montar treino
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Alunos cadastrados" value={isReady ? stats.students : "..."} tone="emerald" />
        <StatCard label="Exercicios na biblioteca" value={isReady ? stats.exercises : "..."} tone="indigo" />
        <StatCard label="Treinos salvos" value={isReady ? stats.workouts : "..."} tone="amber" />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-black text-zinc-950">Alunos recentes</h2>
          <Link href="/alunos" className="text-sm font-bold text-emerald-700 hover:text-emerald-800">
            Ver todos
          </Link>
        </div>
        <div className="grid gap-3">
          {students.slice(0, 4).map((student) => (
            <Link
              key={student.id}
              href={`/alunos/${student.id}`}
              className="rounded-md border border-zinc-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-zinc-950">{student.name}</p>
                  <p className="text-sm text-zinc-500">{student.goal}</p>
                </div>
                <p className="text-sm font-semibold text-zinc-600">
                  {student.workouts?.length || 0} treino(s)
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
