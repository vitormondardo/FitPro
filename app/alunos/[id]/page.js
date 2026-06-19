"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useFitProStore } from "@/lib/useFitProStore";

export default function StudentRecordPage() {
  const { id } = useParams();
  const { getStudentById, addNote, isReady } = useFitProStore();
  const student = getStudentById(id);
  const [note, setNote] = useState({
    date: new Date().toISOString().slice(0, 10),
    text: ""
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!note.date || !note.text.trim()) return;

    addNote(id, note);
    setNote({ date: new Date().toISOString().slice(0, 10), text: "" });
  };

  if (!isReady) {
    return <p className="text-zinc-600">Carregando prontuario...</p>;
  }

  if (!student) {
    return (
      <div className="rounded-md border border-zinc-200 bg-white p-6">
        <h1 className="text-2xl font-black text-zinc-950">Aluno nao encontrado</h1>
        <Link href="/alunos" className="mt-4 inline-block text-sm font-bold text-emerald-700">
          Voltar para alunos
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/alunos" className="text-sm font-bold text-emerald-700 hover:text-emerald-800">
        Voltar para alunos
      </Link>

      <section className="rounded-md border border-zinc-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-zinc-950">{student.name}</h1>
            <p className="mt-2 text-zinc-600">{student.age} anos</p>
          </div>
          <Link
            href="/treinos"
            className="rounded-md bg-zinc-950 px-4 py-2 text-center text-sm font-bold text-white hover:bg-zinc-800"
          >
            Montar treino
          </Link>
        </div>
        <div className="mt-5 rounded-md bg-zinc-50 p-4">
          <p className="text-sm font-bold text-zinc-700">Objetivo</p>
          <p className="mt-1 text-zinc-700">{student.goal}</p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <h2 className="text-xl font-black text-zinc-950">Evolucao</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <label className="block">
              <span className="text-sm font-bold text-zinc-700">Data</span>
              <input
                type="date"
                value={note.date}
                onChange={(event) => setNote({ ...note, date: event.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-zinc-700">Anotacao</span>
              <textarea
                value={note.text}
                onChange={(event) => setNote({ ...note, text: event.target.value })}
                className="mt-1 min-h-28 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Registre percepcoes, medidas, cargas, dores ou observacoes."
              />
            </label>
            <button
              type="submit"
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Adicionar anotacao
            </button>
          </form>

          <div className="mt-5 space-y-3">
            {(student.notes || []).map((item) => (
              <article key={item.id} className="rounded-md border border-zinc-200 p-3">
                <p className="text-xs font-bold text-zinc-500">{item.date}</p>
                <p className="mt-1 text-sm text-zinc-700">{item.text}</p>
              </article>
            ))}
            {student.notes?.length === 0 && (
              <p className="text-sm text-zinc-500">Nenhuma anotacao cadastrada ainda.</p>
            )}
          </div>
        </div>

        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <h2 className="text-xl font-black text-zinc-950">Treinos salvos</h2>
          <div className="mt-4 space-y-4">
            {(student.workouts || []).map((workout) => (
              <article key={workout.id} className="rounded-md border border-zinc-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-black text-zinc-950">{workout.name}</h3>
                    <p className="text-xs font-bold text-zinc-500">{workout.date}</p>
                  </div>
                  <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">
                    {workout.items.length} exercicio(s)
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-zinc-700">
                  {workout.items.map((item) => (
                    <li key={`${workout.id}-${item.exerciseId}`} className="flex justify-between gap-3">
                      <span>{item.name}</span>
                      <span className="font-bold">{item.sets}x{item.reps}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
            {student.workouts?.length === 0 && (
              <p className="text-sm text-zinc-500">Nenhum treino salvo para este aluno.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
