"use client";

import { useMemo, useState } from "react";
import { useFitProStore } from "@/lib/useFitProStore";

export default function WorkoutsPage() {
  const { students, exercises, addWorkout } = useFitProStore();
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [workoutName, setWorkoutName] = useState("");
  const [selectedExerciseId, setSelectedExerciseId] = useState("");
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(12);
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === selectedStudentId),
    [selectedStudentId, students]
  );

  const handleAddItem = () => {
    const exercise = exercises.find((item) => item.id === selectedExerciseId);
    if (!exercise) return;

    setItems((current) => [
      ...current,
      {
        exerciseId: exercise.id,
        name: exercise.name,
        sets: Number(sets),
        reps: Number(reps)
      }
    ]);
    setSelectedExerciseId("");
    setSets(3);
    setReps(12);
  };

  const handleRemoveItem = (indexToRemove) => {
    setItems((current) => current.filter((_, index) => index !== indexToRemove));
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!selectedStudentId || items.length === 0) return;

    addWorkout(selectedStudentId, { name: workoutName, items });
    setWorkoutName("");
    setItems([]);
    setMessage("Treino salvo no prontuario do aluno.");
    window.setTimeout(() => setMessage(""), 2500);
  };

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-black tracking-tight text-zinc-950">Montagem de treino</h1>
        <p className="mt-2 text-zinc-600">
          Selecione um aluno, escolha exercicios da biblioteca e salve o treino no perfil.
        </p>
      </section>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <section className="space-y-5 rounded-md border border-zinc-200 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-zinc-700">Aluno</span>
              <select
                value={selectedStudentId}
                onChange={(event) => setSelectedStudentId(event.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="">Selecione</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-zinc-700">Nome do treino</span>
              <input
                value={workoutName}
                onChange={(event) => setWorkoutName(event.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Ex.: Treino A - Superiores"
              />
            </label>
          </div>

          <div className="rounded-md bg-zinc-50 p-4">
            <h2 className="text-lg font-black text-zinc-950">Adicionar exercicio</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_96px_96px_auto] sm:items-end">
              <label className="block">
                <span className="text-sm font-bold text-zinc-700">Exercicio</span>
                <select
                  value={selectedExerciseId}
                  onChange={(event) => setSelectedExerciseId(event.target.value)}
                  className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Selecione</option>
                  {exercises.map((exercise) => (
                    <option key={exercise.id} value={exercise.id}>
                      {exercise.name} - {exercise.muscleGroup}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-bold text-zinc-700">Series</span>
                <input
                  type="number"
                  min="1"
                  value={sets}
                  onChange={(event) => setSets(event.target.value)}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-bold text-zinc-700">Reps</span>
                <input
                  type="number"
                  min="1"
                  value={reps}
                  onChange={(event) => setReps(event.target.value)}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Adicionar
              </button>
            </div>
          </div>

          {message && (
            <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
              {message}
            </p>
          )}
        </section>

        <aside className="rounded-md border border-zinc-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-zinc-950">Resumo</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {selectedStudent ? selectedStudent.name : "Nenhum aluno selecionado"}
              </p>
            </div>
            <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
              {items.length} item(s)
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {items.map((item, index) => (
              <div key={`${item.exerciseId}-${index}`} className="rounded-md border border-zinc-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-zinc-950">{item.name}</p>
                    <p className="mt-1 text-sm text-zinc-600">{item.sets} series x {item.reps} reps</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="rounded-md px-2 py-1 text-sm font-bold text-red-600 hover:bg-red-50"
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <p className="rounded-md bg-zinc-50 p-4 text-sm text-zinc-500">
                Adicione exercicios para formar o treino.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!selectedStudentId || items.length === 0}
            className="mt-5 w-full rounded-md bg-zinc-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            Salvar treino
          </button>
        </aside>
      </form>
    </div>
  );
}
