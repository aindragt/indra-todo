"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import { CheckCircle2, ClipboardList, Plus, X } from "lucide-react";
import {
  createTodo,
  deleteTodo,
  toggleTodo,
  updateTodoTitle,
} from "@/app/actions";
import { TodoItemRow } from "@/components/todo-item-row";
import type { TodoFilter, TodoItem } from "@/types/todo";

interface TodoAppProps {
  initialTodos: TodoItem[];
}

type OptimisticAction =
  | { type: "add"; todo: TodoItem }
  | { type: "toggle"; id: string; completed: boolean }
  | { type: "update"; id: string; title: string }
  | { type: "delete"; id: string };

function sortTodos(todos: TodoItem[]): TodoItem[] {
  return [...todos].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

function optimisticReducer(
  state: TodoItem[],
  action: OptimisticAction
): TodoItem[] {
  switch (action.type) {
    case "add":
      return sortTodos([action.todo, ...state]);
    case "toggle":
      return sortTodos(
        state.map((todo) =>
          todo.id === action.id
            ? { ...todo, completed: action.completed }
            : todo
        )
      );
    case "update":
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, title: action.title } : todo
      );
    case "delete":
      return state.filter((todo) => todo.id !== action.id);
    default:
      return state;
  }
}

export function TodoApp({ initialTodos }: TodoAppProps) {
  const [newTitle, setNewTitle] = useState("");
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const [optimisticTodos, dispatchOptimistic] = useOptimistic(
    initialTodos,
    optimisticReducer
  );

  const totalCount = optimisticTodos.length;
  const activeCount = optimisticTodos.filter((t) => !t.completed).length;
  const completedCount = totalCount - activeCount;

  const filteredTodos = optimisticTodos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  function handleAddSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }

    setError(null);
    setNewTitle("");

    const now = new Date().toISOString();
    const tempTodo: TodoItem = {
      id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    startTransition(async () => {
      dispatchOptimistic({ type: "add", todo: tempTodo });
      const result = await createTodo(trimmed);
      if (!result.ok && result.error) {
        setError(result.error);
      }
    });
  }

  function handleToggle(id: string, completed: boolean) {
    setError(null);
    startTransition(async () => {
      dispatchOptimistic({ type: "toggle", id, completed });
      const result = await toggleTodo(id, completed);
      if (!result.ok && result.error) {
        setError(result.error);
      }
    });
  }

  function handleUpdateTitle(id: string, title: string) {
    setError(null);
    startTransition(async () => {
      dispatchOptimistic({ type: "update", id, title });
      const result = await updateTodoTitle(id, title);
      if (!result.ok && result.error) {
        setError(result.error);
      }
    });
  }

  function handleDelete(id: string) {
    setError(null);
    startTransition(async () => {
      dispatchOptimistic({ type: "delete", id });
      const result = await deleteTodo(id);
      if (!result.ok && result.error) {
        setError(result.error);
      }
    });
  }

  const filterTabs: { key: TodoFilter; label: string; count: number }[] = [
    { key: "all", label: "Semua", count: totalCount },
    { key: "active", label: "Aktif", count: activeCount },
    { key: "completed", label: "Selesai", count: completedCount },
  ];

  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Daftar Tugas
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Fokus pada hal penting, selesaikan satu per satu.
          </p>
        </div>

        <div
          aria-live="polite"
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
            activeCount > 0
              ? "bg-zinc-900 text-white"
              : "bg-zinc-200/80 text-zinc-700"
          }`}
        >
          {totalCount > 0 && activeCount === 0 && (
            <CheckCircle2 className="h-3.5 w-3.5 text-zinc-700" />
          )}
          <span>{activeCount} tersisa</span>
        </div>
      </header>

      {/* Main Card */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm">
        {/* Add Todo Form */}
        <form
          onSubmit={handleAddSubmit}
          className="flex items-center gap-2 border-b border-zinc-100 p-3 sm:p-4"
        >
          <input
            ref={inputRef}
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Tambah tugas baru..."
            maxLength={200}
            aria-label="Tambah tugas baru"
            className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-2xs transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah</span>
          </button>
        </form>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 border-b border-red-100 bg-red-50 px-4 py-2.5 text-xs text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Tutup pesan kesalahan"
              className="rounded p-0.5 text-red-500 transition hover:bg-red-100 hover:text-red-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="border-b border-zinc-100 bg-zinc-50/50 px-3 py-2.5 sm:px-4">
          <div
            role="tablist"
            aria-label="Filter tugas"
            className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-200/60 p-1"
          >
            {filterTabs.map((tab) => {
              const isActive = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.key)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
                    isActive
                      ? "bg-zinc-900 text-white shadow-2xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      isActive
                        ? "bg-white/20 text-zinc-100"
                        : "bg-zinc-300/60 text-zinc-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Todo List / Empty State */}
        {filteredTodos.length > 0 ? (
          <ul className="divide-y divide-zinc-100">
            {filteredTodos.map((todo) => (
              <TodoItemRow
                key={todo.id}
                todo={todo}
                isPendingItem={todo.id.startsWith("temp-")}
                onToggle={handleToggle}
                onUpdateTitle={handleUpdateTitle}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
              {filter === "active" && totalCount > 0 ? (
                <CheckCircle2 className="h-5 w-5 text-zinc-600" />
              ) : (
                <ClipboardList className="h-5 w-5" />
              )}
            </div>
            <p className="text-sm font-medium text-zinc-700">
              {filter === "all" && "Belum ada tugas"}
              {filter === "active" &&
                (totalCount > 0
                  ? "Semua tugas sudah selesai"
                  : "Belum ada tugas aktif")}
              {filter === "completed" && "Belum ada tugas selesai"}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              {filter === "all" &&
                "Ketik tugas di kolom atas lalu tekan Enter untuk menambahkan."}
              {filter === "active" &&
                (totalCount > 0
                  ? "Kerja bagus! Kamu bisa menambah tugas baru kapan saja."
                  : "Tambahkan tugas pertamamu di kolom atas.")}
              {filter === "completed" &&
                "Centang tugas yang sudah dikerjakan untuk melihatnya di sini."}
            </p>
          </div>
        )}

        {/* Footer Progress */}
        {totalCount > 0 && (
          <footer className="border-t border-zinc-100 bg-zinc-50/60 px-4 py-3">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>
                {completedCount} dari {totalCount} tugas selesai
              </span>
              <span className="font-medium tabular-nums text-zinc-700">
                {progressPercent}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
              <div
                className="h-full rounded-full bg-zinc-900 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </footer>
        )}
      </section>

      <p className="text-center text-xs text-zinc-400">
        Tip: Klik dua kali pada judul tugas atau tekan ikon pensil untuk edit cepat.
      </p>
    </div>
  );
}
