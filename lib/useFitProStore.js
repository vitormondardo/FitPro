"use client";

import { useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";

const mockStudents = [
  {
    id: "stu-ana",
    name: "Ana Martins",
    age: 32,
    goal: "Hipertrofia e melhora de postura",
    notes: [
      {
        id: "note-ana-1",
        date: "2026-05-10",
        text: "Relatou mais energia nos treinos de membros inferiores."
      }
    ],
    workouts: [
      {
        id: "workout-ana-1",
        name: "Treino A - Base",
        date: "2026-05-12",
        items: [
          { exerciseId: "ex-agachamento", name: "Agachamento livre", sets: 4, reps: 10 },
          { exerciseId: "ex-remada", name: "Remada baixa", sets: 3, reps: 12 }
        ]
      }
    ]
  },
  {
    id: "stu-bruno",
    name: "Bruno Lima",
    age: 41,
    goal: "Emagrecimento e condicionamento",
    notes: [],
    workouts: []
  }
];

const mockExercises = [
  { id: "ex-agachamento", name: "Agachamento livre", muscleGroup: "Pernas" },
  { id: "ex-supino", name: "Supino reto", muscleGroup: "Peito" },
  { id: "ex-remada", name: "Remada baixa", muscleGroup: "Costas" },
  { id: "ex-prancha", name: "Prancha abdominal", muscleGroup: "Core" }
];

const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function useFitProStore() {
  const [students, setStudents, studentsReady] = useLocalStorage(
    "fitpro:students",
    mockStudents
  );
  const [exercises, setExercises, exercisesReady] = useLocalStorage(
    "fitpro:exercises",
    mockExercises
  );

  const isReady = studentsReady && exercisesReady;

  const stats = useMemo(() => {
    const workoutCount = students.reduce(
      (total, student) => total + (student.workouts?.length || 0),
      0
    );

    return {
      students: students.length,
      exercises: exercises.length,
      workouts: workoutCount
    };
  }, [exercises.length, students]);

  const addStudent = ({ name, age, goal }) => {
    const student = {
      id: uid("stu"),
      name: name.trim(),
      age: Number(age),
      goal: goal.trim(),
      notes: [],
      workouts: []
    };

    setStudents((current) => [student, ...current]);
    return student;
  };

  const addNote = (studentId, { date, text }) => {
    const note = {
      id: uid("note"),
      date,
      text: text.trim()
    };

    setStudents((current) =>
      current.map((student) =>
        student.id === studentId
          ? { ...student, notes: [note, ...(student.notes || [])] }
          : student
      )
    );
  };

  const addExercise = ({ name, muscleGroup }) => {
    const exercise = {
      id: uid("ex"),
      name: name.trim(),
      muscleGroup: muscleGroup.trim()
    };

    setExercises((current) => [exercise, ...current]);
    return exercise;
  };

  const addWorkout = (studentId, { name, items }) => {
    const workout = {
      id: uid("workout"),
      name: name.trim() || "Treino sem nome",
      date: new Date().toISOString().slice(0, 10),
      items
    };

    setStudents((current) =>
      current.map((student) =>
        student.id === studentId
          ? { ...student, workouts: [workout, ...(student.workouts || [])] }
          : student
      )
    );
  };

  const getStudentById = (studentId) =>
    students.find((student) => student.id === studentId);

  return {
    students,
    exercises,
    stats,
    isReady,
    addStudent,
    addNote,
    addExercise,
    addWorkout,
    getStudentById
  };
}
