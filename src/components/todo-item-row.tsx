"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import type { TodoItem } from "@/types/todo";

interface TodoItemRowProps {
  todo: TodoItem;
  isPendingItem: boolean;
  onToggle: (id: string, completed: boolean) => void;
  onUpdateTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItemRow({
  todo,
  isPendingItem,
  onToggle,
  onUpdateTitle,
  onDelete,
}: TodoItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipBlurRef = useRef(false);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function startEditing() {
    if (isPendingItem) return;
    skipBlurRef.current = false;
    setDraft(todo.title);
    setIsEditing(true);
  }

  function handleCancel() {
    skipBlurRef.current = true;
    setDraft(todo.title);
    setIsEditing(false);
  }

  function handleSave() {
    skipBlurRef.current = true;
    const trimmed = draft.trim();
    setIsEditing(false);

    if (!trimmed || trimmed === todo.title) {
      setDraft(todo.title);
      return;
    }

    onUpdateTitle(todo.id, trimmed);
  }

  function handleBlur() {
    if (skipBlurRef.current) return;
    handleSave();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    }
  }

  return (
    <li
      className={`group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-zinc-50/80 ${
        isPendingItem ? "opacity-60" : ""
      }`}
    >
      <button
        type="button"
        disabled={isPendingItem}
        onClick={() => onToggle(todo.id, !todo.completed)}
        aria-label={
          todo.completed ? "Tandai belum selesai" : "Tandai selesai"
        }
        aria-pressed={todo.completed}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed ${
          todo.completed
            ? "border-zinc-900 bg-zinc-900 text-white"
            : "border-zinc-300 bg-white text-transparent hover:border-zinc-500"
        }`}
      >
        <Check className="h-3 w-3 stroke-[2.75]" />
      </button>

      {isEditing ? (
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            maxLength={200}
            aria-label="Edit judul tugas"
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-sm text-zinc-900 shadow-2xs outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleSave}
            aria-label="Simpan perubahan"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-1"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleCancel}
            aria-label="Batal edit"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          <span
            onDoubleClick={startEditing}
            title="Klik dua kali untuk mengedit"
            className={`min-w-0 flex-1 cursor-text select-none break-words text-sm leading-snug transition-colors sm:text-[15px] ${
              todo.completed ? "text-zinc-400 line-through" : "text-zinc-800"
            }`}
          >
            {todo.title}
          </span>

          <div className="flex shrink-0 items-center gap-0.5 sm:opacity-75 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              disabled={isPendingItem}
              onClick={startEditing}
              aria-label={`Edit tugas ${todo.title}`}
              title="Edit tugas"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={isPendingItem}
              onClick={() => onDelete(todo.id)}
              aria-label={`Hapus tugas ${todo.title}`}
              title="Hapus tugas"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      )}
    </li>
  );
}
