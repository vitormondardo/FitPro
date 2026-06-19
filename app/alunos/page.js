"use client";

import Link from "next/link";
import { useState } from "react";
import { useFitProStore } from "@/lib/useFitProStore";

export default function StudentsPage() {
  const { students, addStudent } = useFitProStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", age: "", goal: "" });

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.age || !form.goal.trim()) return;

    addStudent(form);
    setForm({ name: "", age: "", goal: "" });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-950">Alunos</h1>
          <p className="mt-2 text-zinc-600">Cadastre alunos e acompanhe evolucao, notas e treinos.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-700"
        >
          Novo aluno
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {students.map((student) => (
          <Link
            key={student.id}
            href={`/alunos/${student.id}`}
            className="rounded-md border border-zinc-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-zinc-950">{student.name}</h2>
                <p className="mt-1 text-sm text-zinc-500">{student.age} anos</p>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-700">
                {student.workouts?.length || 0} treino(s)
              </span>
            </div>
            <p className="mt-4 text-sm text-zinc-600">{student.goal}</p>
          </Link>
        ))}
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/50 p-4">
          <form onSubmit={handleSubmit} className="w-full max-w-md rounded-md bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-zinc-950">Cadastrar aluno</h2>
                <p className="mt-1 text-sm text-zinc-500">Dados essenciais para iniciar o prontuario.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md px-2 py-1 text-sm font-bold text-zinc-500 hover:bg-zinc-100"
              >
                X
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="text-sm font-bold text-zinc-700">Nome</span>
                <input
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Ex.: Camila Rocha"
                />
              </label>
              <label className="block">
                <span className="text-sm font-bold text-zinc-700">Idade</span>
                <input
                  type="number"
                  min="1"
                  value={form.age}
                  onChange={(event) => setForm({ ...form, age: event.target.value })}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Ex.: 29"
                />
              </label>
              <label className="block">
                <span className="text-sm font-bold text-zinc-700">Objetivo</span>
                <textarea
                  value={form.goal}
                  onChange={(event) => setForm({ ...form, goal: event.target.value })}
                  className="mt-1 min-h-24 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Ex.: Ganho de massa e fortalecimento de joelho"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Salvar aluno
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
