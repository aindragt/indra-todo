"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, X } from "lucide-react";
import { addDaysToDateKey, extractDateKey } from "@/lib/date";
import {
  PRIORITY_META,
  TODO_CATEGORIES,
  TODO_PRIORITIES,
  type SerializedTodo,
  type TodoCategory,
  type TodoFormPayload,
  type TodoPriority,
} from "@/types/todo";

interface TodoModalProps {
  mode: "create" | "edit";
  initialTodo?: SerializedTodo | null;
  defaultCategory: TodoCategory;
  todayKey: string;
  onClose: () => void;
  onSubmit: (payload: TodoFormPayload) => void;
}

export function TodoModal({
  mode,
  initialTodo,
  defaultCategory,
  todayKey,
  onClose,
  onSubmit,
}: TodoModalProps) {
  const [title, setTitle] = useState(initialTodo?.title ?? "");
  const [notes, setNotes] = useState(initialTodo?.notes ?? "");
  const [priority, setPriority] = useState<TodoPriority>(
    initialTodo?.priority ?? "MEDIUM"
  );
  const [category, setCategory] = useState<TodoCategory>(
    initialTodo?.category ?? defaultCategory
  );
  const [dueDate, setDueDate] = useState(
    extractDateKey(initialTodo?.dueDate) ?? ""
  );
  const [error, setError] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInputRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Judul tugas wajib diisi.");
      titleInputRef.current?.focus();
      return;
    }

    setError(null);
    onSubmit({
      title: trimmed,
      notes: notes.trim() || null,
      priority,
      category,
      dueDate: dueDate || null,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="todo-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog Card */}
      <div className="relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="todo-modal-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              {mode === "create" ? "Tambah Tugas Baru" : "Edit Tugas"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === "create"
                ? "Lengkapi detail tugas Anda di bawah ini."
                : "Perbarui informasi, catatan, prioritas, atau deadline tugas."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 sm:h-8 sm:w-8 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleFormSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            {/* Title */}
            <div>
              <label
                htmlFor="modal-todo-title"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Judul Tugas <span className="text-rose-500">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="modal-todo-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                maxLength={200}
                placeholder="Contoh: Selesaikan laporan mingguan"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-10 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="modal-todo-notes"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Catatan
              </label>
              <textarea
                id="modal-todo-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={2000}
                placeholder="Tambahkan detail, poin penting, atau catatan multi-baris..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Mendukung{" "}
                <strong className="font-semibold text-slate-700 dark:text-slate-300">
                  **tebal**
                </strong>
                , daftar (
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  - item
                </code>
                ),{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  `kode`
                </code>
                , dan link otomatis
              </p>
            </div>

            {/* Priority */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Prioritas
              </span>
              <div className="grid grid-cols-3 gap-2">
                {TODO_PRIORITIES.map((p) => {
                  const meta = PRIORITY_META[p];
                  const active = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex touch-manipulation items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition sm:py-2 ${
                        active
                          ? `${meta.badgeClass} ring-2 ring-indigo-500/20`
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category + Due Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="modal-todo-category"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Kategori
                </label>
                <select
                  id="modal-todo-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TodoCategory)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-10 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {TODO_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="modal-todo-due"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Deadline
                  </label>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setDueDate(todayKey)}
                      className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Hari Ini
                    </button>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => setDueDate(addDaysToDateKey(todayKey, 1))}
                      className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Besok
                    </button>
                    {dueDate && (
                      <>
                        <span className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <button
                          type="button"
                          onClick={() => setDueDate("")}
                          className="font-medium text-rose-600 hover:underline dark:text-rose-400"
                        >
                          Hapus
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="relative flex items-center">
                  <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    id="modal-todo-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-10 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-200/80 bg-white px-5 py-3.5 sm:py-4 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={onClose}
              className="h-11 touch-manipulation rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:h-9 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-11 touch-manipulation rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs shadow-indigo-500/25 transition hover:bg-indigo-700 active:scale-[0.98] sm:h-9 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {mode === "create" ? "Simpan Tugas" : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
