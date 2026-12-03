"use client";

import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Pencil,
  Trash2,
} from "lucide-react";
import { MarkdownNotes } from "@/components/MarkdownNotes";
import { formatCreatedAtId, getDueDateDisplay } from "@/lib/date";
import {
  CATEGORY_META,
  PRIORITY_META,
  type SerializedTodo,
} from "@/types/todo";

interface TodoItemProps {
  todo: SerializedTodo;
  todayKey: string;
  isPending?: boolean;
  onToggle: (id: number, completed: boolean) => void;
  onEdit: (todo: SerializedTodo) => void;
  onDelete: (id: number) => void;
}

export function TodoItem({
  todo,
  todayKey,
  isPending = false,
  onToggle,
  onEdit,
  onDelete,
}: TodoItemProps) {
  const [expanded, setExpanded] = useState(false);

  const priorityMeta = PRIORITY_META[todo.priority];
  const categoryMeta = CATEGORY_META[todo.category];
  const dueDisplay = getDueDateDisplay(todo.dueDate, todo.completed, todayKey);
  const hasNotes = Boolean(todo.notes && todo.notes.trim().length > 0);

  const dueBadgeClass =
    dueDisplay?.status === "overdue"
      ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
      : dueDisplay?.status === "today"
        ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
        : dueDisplay?.status === "completed"
          ? "border-slate-200/80 bg-slate-100/70 text-slate-400 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-500"
          : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

  return (
    <li
      className={`group transition-colors ${
        isPending ? "opacity-60" : ""
      } ${
        expanded
          ? "bg-slate-50/70 dark:bg-slate-800/30"
          : "hover:bg-slate-50/80 dark:hover:bg-slate-800/30"
      }`}
    >
      {/* Main Row */}
      <div className="flex items-start gap-3 px-4 py-3.5 sm:items-center sm:px-5">
        {/* Interactive Checkbox (44x44px touch target on mobile) */}
        <button
          type="button"
          disabled={isPending}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(todo.id, !todo.completed);
          }}
          aria-label={
            todo.completed
              ? `Tandai "${todo.title}" belum selesai`
              : `Tandai "${todo.title}" selesai`
          }
          aria-pressed={todo.completed}
          className="-m-2.5 mt-[-0.45rem] flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-xl transition active:bg-indigo-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed sm:-m-1.5 sm:mt-0 sm:h-9 sm:w-9 dark:active:bg-indigo-500/15"
        >
          <span
            className={`flex h-[22px] w-[22px] items-center justify-center rounded-md border-[1.5px] transition-all sm:h-5 sm:w-5 ${
              todo.completed
                ? "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500"
                : "border-slate-300 bg-white text-transparent hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-indigo-400"
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
          </span>
        </button>

        {/* Clickable Content Area (Expand/Collapse Notes) */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setExpanded((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setExpanded((prev) => !prev);
            }
          }}
          aria-expanded={expanded}
          className="min-w-0 flex-1 cursor-pointer select-none focus-visible:outline-none"
        >
          <div className="flex items-center gap-2">
            <span
              className={`break-words text-sm font-medium leading-snug sm:text-[15px] ${
                todo.completed
                  ? "text-slate-400 line-through dark:text-slate-500"
                  : "text-slate-800 dark:text-slate-100"
              }`}
            >
              {todo.title}
            </span>

            {hasNotes && (
              <span
                title="Memiliki catatan — klik untuk melihat"
                className="inline-flex shrink-0 items-center text-indigo-500 dark:text-indigo-400"
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="sr-only">Memiliki catatan</span>
              </span>
            )}

            {isPending && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                Menyimpan...
              </span>
            )}
          </div>

          {/* Badges Row */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {/* Priority Badge */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                todo.completed
                  ? "border-slate-200/80 bg-slate-100/70 text-slate-400 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-500"
                  : priorityMeta.badgeClass
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  todo.completed
                    ? "bg-slate-400 dark:bg-slate-600"
                    : priorityMeta.dotClass
                }`}
                aria-hidden="true"
              />
              {priorityMeta.label}
            </span>

            {/* Category Badge */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                todo.completed
                  ? "border-slate-200/80 bg-slate-100/70 text-slate-400 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-500"
                  : categoryMeta.badgeClass
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  todo.completed
                    ? "bg-slate-400 dark:bg-slate-600"
                    : categoryMeta.dotClass
                }`}
                aria-hidden="true"
              />
              {todo.category}
            </span>

            {/* Due Date Badge */}
            {dueDisplay && (
              <span
                title={`Tenggat: ${dueDisplay.fullDate}`}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${dueBadgeClass}`}
              >
                {dueDisplay.status === "overdue" ? (
                  <AlertCircle className="h-3 w-3 shrink-0" />
                ) : dueDisplay.status === "today" ? (
                  <Clock className="h-3 w-3 shrink-0" />
                ) : (
                  <Calendar className="h-3 w-3 shrink-0" />
                )}
                <span>{dueDisplay.label}</span>
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons (comfortable touch targets on mobile) */}
        <div className="-mr-1.5 flex shrink-0 items-center gap-0.5 sm:mr-0 sm:gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((prev) => !prev);
            }}
            aria-expanded={expanded}
            aria-label={expanded ? "Tutup detail catatan" : "Lihat detail catatan"}
            title={expanded ? "Tutup catatan" : "Lihat detail & catatan"}
            className={`flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:h-8 sm:w-8 sm:rounded-lg ${
              expanded
                ? "bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(todo);
            }}
            aria-label={`Edit tugas "${todo.title}"`}
            title="Edit tugas"
            className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8 sm:rounded-lg dark:text-slate-500 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-400"
          >
            <Pencil className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(todo.id);
            }}
            aria-label={`Hapus tugas "${todo.title}"`}
            title="Hapus tugas"
            className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8 sm:rounded-lg dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          </button>
        </div>
      </div>

      {/* Expandable Notes Detail Drawer */}
      {expanded && (
        <div className="border-t border-slate-200/70 bg-slate-50/90 px-4 py-3.5 pl-12 sm:px-5 sm:pl-[3.25rem] dark:border-slate-800/80 dark:bg-slate-900/60">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                Catatan Tugas
              </span>
              <button
                type="button"
                disabled={isPending}
                onClick={() => onEdit(todo)}
                className="-mr-2 rounded-lg px-2 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50/80 hover:underline disabled:opacity-40 sm:mr-0 sm:p-0 sm:hover:bg-transparent dark:text-indigo-400 dark:hover:bg-indigo-500/10 sm:dark:hover:bg-transparent"
              >
                {hasNotes ? "Edit detail" : "+ Tambah catatan"}
              </button>
            </div>

            {hasNotes && todo.notes ? (
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/70">
                <MarkdownNotes content={todo.notes} />
              </div>
            ) : (
              <p className="text-xs italic text-slate-400 dark:text-slate-500">
                Belum ada catatan untuk tugas ini.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
              <span>Dibuat: {formatCreatedAtId(todo.createdAt)}</span>
              {dueDisplay && <span>Deadline: {dueDisplay.fullDate}</span>}
              <span>Status: {todo.completed ? "Selesai" : "Aktif"}</span>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

