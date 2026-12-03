"use client";

import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  ListTodo,
} from "lucide-react";
import type { ActiveView } from "@/types/todo";

interface StatsCardsProps {
  total: number;
  active: number;
  completed: number;
  highPriorityActive: number;
  todayCount: number;
  overdueCount: number;
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
}

export function StatsCards({
  total,
  active,
  completed,
  highPriorityActive,
  todayCount,
  overdueCount,
  activeView,
  onSelectView,
}: StatsCardsProps) {
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const urgentTotal = todayCount + overdueCount;

  const isSelected = (filter: "all" | "active" | "completed" | "today" | "overdue") =>
    activeView.type === "filter" && activeView.value === filter;

  return (
    <section
      aria-label="Ringkasan statistik tugas"
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      {/* Total Tugas */}
      <button
        type="button"
        onClick={() => onSelectView({ type: "filter", value: "all" })}
        className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:shadow-sm ${
          isSelected("all")
            ? "border-indigo-300 bg-white ring-2 ring-indigo-500/15 dark:border-indigo-500/50 dark:bg-slate-900 dark:ring-indigo-500/20"
            : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Tugas
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <ClipboardList className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl dark:text-white">
            {total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {completionRate}% telah terselesaikan
          </p>
        </div>
      </button>

      {/* Tugas Aktif */}
      <button
        type="button"
        onClick={() => onSelectView({ type: "filter", value: "active" })}
        className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:shadow-sm ${
          isSelected("active")
            ? "border-sky-300 bg-white ring-2 ring-sky-500/15 dark:border-sky-500/50 dark:bg-slate-900 dark:ring-sky-500/20"
            : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Tugas Aktif
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
            <ListTodo className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl dark:text-white">
            {active}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {highPriorityActive > 0
              ? `${highPriorityActive} prioritas tinggi`
              : "Tidak ada prioritas tinggi"}
          </p>
        </div>
      </button>

      {/* Selesai */}
      <button
        type="button"
        onClick={() => onSelectView({ type: "filter", value: "completed" })}
        className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:shadow-sm ${
          isSelected("completed")
            ? "border-emerald-300 bg-white ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-slate-900 dark:ring-emerald-500/20"
            : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Selesai
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl dark:text-white">
            {completed}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {completed > 0 ? "Kerja bagus, teruskan!" : "Belum ada yang selesai"}
          </p>
        </div>
      </button>

      {/* Tenggat Hari Ini / Terlewat */}
      <button
        type="button"
        onClick={() =>
          onSelectView({
            type: "filter",
            value: overdueCount > 0 ? "overdue" : "today",
          })
        }
        className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:shadow-sm ${
          isSelected("today") || isSelected("overdue")
            ? overdueCount > 0
              ? "border-rose-300 bg-white ring-2 ring-rose-500/15 dark:border-rose-500/50 dark:bg-slate-900 dark:ring-rose-500/20"
              : "border-amber-300 bg-white ring-2 ring-amber-500/15 dark:border-amber-500/50 dark:bg-slate-900 dark:ring-amber-500/20"
            : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Hari Ini / Terlewat
          </span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
              overdueCount > 0
                ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
                : "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
            }`}
          >
            {overdueCount > 0 ? (
              <AlertTriangle className="h-4 w-4" />
            ) : (
              <CalendarClock className="h-4 w-4" />
            )}
          </span>
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl dark:text-white">
            {urgentTotal}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="font-medium text-amber-600 dark:text-amber-400">
              {todayCount} hari ini
            </span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span
              className={
                overdueCount > 0
                  ? "font-semibold text-rose-600 dark:text-rose-400"
                  : "text-slate-500 dark:text-slate-400"
              }
            >
              {overdueCount} terlewat
            </span>
          </div>
        </div>
      </button>
    </section>
  );
}

