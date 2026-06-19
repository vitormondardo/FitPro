"use client";

import { useState } from "react";
import { useFitProStore } from "@/lib/useFitProStore";

export default function ExercisesPage() {
  const { exercises, addExercise } = useFitProStore();
  const [form, setForm] = useState({ name: "", muscleGroup: "" });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.muscleGroup.trim()) return;

    addExercise(form);
    setForm({ name: "", muscleGroup: "" });
  };

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-black tracking-tight text-zinc-950">Biblioteca de exercicios</h1>
        <p className="mt-2 text-zinc-600">Cadastre exercicios para reutilizar na montagem dos treinos.</p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form onSubmit={handleSubmit} className="h-fit rounded-md border border-zinc-200 bg-white p-5">
          <h2 className="text-lg font-black text-zinc-950">Novo exercicio</h2>
          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="text-sm font-bold text-zinc-700">Nome</span>
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Ex.: Desenvolvimento"
              />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-zinc-700">Grupo muscular</span>
              <input
                value={form.muscleGroup}
                onChange={(event) => setForm({ ...form, muscleGroup: event.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Ex.: Ombros"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Salvar exercicio
            </button>
          </div>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          {exercises.map((exercise) => (
            <article key={exercise.id} className="rounded-md border border-zinc-200 bg-white p-4">
              <h2 className="font-black text-zinc-950">{exercise.name}</h2>
              <p className="mt-2 text-sm font-semibold text-indigo-700">{exercise.muscleGroup}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
