"use client";

import { useRef, useState } from "react";
import {
  Calendar,
  ChevronDown,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import { addDaysToDateKey } from "@/lib/date";
import {
  PRIORITY_META,
  TODO_CATEGORIES,
  TODO_PRIORITIES,
  type TodoCategory,
  type TodoFormPayload,
  type TodoPriority,
} from "@/types/todo";

interface QuickAddFormProps {
  defaultCategory: TodoCategory;
  todayKey: string;
  onAdd: (payload: TodoFormPayload) => void;
}

export function QuickAddForm({
  defaultCategory,
  todayKey,
  onAdd,
}: QuickAddFormProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<TodoPriority>("MEDIUM");
  const [customCategory, setCustomCategory] = useState<TodoCategory | null>(
    null
  );
  const [dueDate, setDueDate] = useState("");
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const effectiveCategory = customCategory ?? defaultCategory;
  const hasExtraOptions =
    Boolean(notes.trim()) ||
    priority !== "MEDIUM" ||
    effectiveCategory !== defaultCategory ||
    Boolean(dueDate);

  function submitTodo() {
    const trimmed = title.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }

    onAdd({
      title: trimmed,
      notes: notes.trim() || null,
      priority,
      category: effectiveCategory,
      dueDate: dueDate || null,
    });

    setTitle("");
    setNotes("");
    setPriority("MEDIUM");
    setCustomCategory(null);
    setDueDate("");
    inputRef.current?.focus();
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submitTodo();
  }

  function handleNotesKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      submitTodo();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition-shadow focus-within:border-indigo-300 focus-within:shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/15 dark:border-slate-800 dark:bg-slate-900 dark:focus-within:border-indigo-500/60 dark:focus-within:ring-indigo-500/20"
    >
      {/* Main Quick Input Row */}
      <div className="flex items-center gap-2 px-3 py-2.5 sm:gap-2.5 sm:px-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
          <Plus className="h-4 w-4 stroke-[2.5]" />
        </span>

        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Tambah tugas cepat... tekan Enter untuk menyimpan"
          aria-label="Judul tugas baru"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-slate-900 placeholder:text-slate-400 outline-none sm:text-sm dark:text-white dark:placeholder:text-slate-500"
        />

        {/* Expand detail toggle */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={
            expanded
              ? "Tutup opsi detail tugas"
              : "Tampilkan opsi catatan, prioritas, kategori, dan deadline"
          }
          title="Isi detail tugas (Catatan, Prioritas, Kategori, Deadline)"
          className={`inline-flex h-10 shrink-0 touch-manipulation items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition sm:h-8 ${
            expanded || hasExtraOptions
              ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300"
              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Detail</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Quick Submit Button */}
        <button
          type="submit"
          disabled={!title.trim()}
          className="inline-flex h-10 shrink-0 touch-manipulation items-center justify-center rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:h-8 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Tambah
        </button>
      </div>

      {/* Expandable Optional Details */}
      {expanded && (
        <div className="space-y-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-800/35">
          <div>
            <label
              htmlFor="quick-add-notes"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Catatan{" "}
              <span className="font-normal text-slate-400 dark:text-slate-500">
                (opsional, Ctrl+Enter untuk simpan)
              </span>
            </label>
            <textarea
              id="quick-add-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onKeyDown={handleNotesKeyDown}
              maxLength={2000}
              placeholder="Tulis deskripsi, langkah kerja, atau tautan penting..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Prioritas */}
            <div>
              <label
                htmlFor="quick-add-priority"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Prioritas
              </label>
              <select
                id="quick-add-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TodoPriority)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-9 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {TODO_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_META[p].label}
                  </option>
                ))}
              </select>
            </div>

            {/* Kategori */}
            <div>
              <label
                htmlFor="quick-add-category"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Kategori
              </label>
              <select
                id="quick-add-category"
                value={effectiveCategory}
                onChange={(e) =>
                  setCustomCategory(e.target.value as TodoCategory)
                }
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-9 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {TODO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Deadline */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="quick-add-due"
                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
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
                <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                <input
                  id="quick-add-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-9 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
