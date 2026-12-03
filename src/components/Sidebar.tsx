"use client";

import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  CircleDot,
  Download,
  LayoutGrid,
  LogOut,
  X,
} from "lucide-react";
import {
  CATEGORY_META,
  TODO_CATEGORIES,
  type ActiveView,
  type MainFilter,
  type TodoCategory,
} from "@/types/todo";

export interface SidebarCounts {
  all: number;
  today: number;
  overdue: number;
  active: number;
  completed: number;
  byCategory: Record<TodoCategory, number>;
}

interface SidebarProps {
  activeView: ActiveView;
  counts: SidebarCounts;
  mobileOpen: boolean;
  onSelectView: (view: ActiveView) => void;
  onCloseMobile: () => void;
  onExportJson: () => void;
  exportingJson?: boolean;
  onLogout: () => void;
  loggingOut?: boolean;
}

const MAIN_MENU_ITEMS: {
  id: MainFilter;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "all", label: "Semua Tugas", icon: LayoutGrid },
  { id: "today", label: "Hari Ini", icon: CalendarClock },
  { id: "overdue", label: "Terlewat", icon: AlertCircle },
  { id: "active", label: "Aktif", icon: CircleDot },
  { id: "completed", label: "Selesai", icon: CheckCircle2 },
];

export function Sidebar({
  activeView,
  counts,
  mobileOpen,
  onSelectView,
  onCloseMobile,
  onExportJson,
  exportingJson = false,
  onLogout,
  loggingOut = false,
}: SidebarProps) {
  const completionPercent =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  function handleSelect(view: ActiveView) {
    onSelectView(view);
    onCloseMobile();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Indra Todo
            </span>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Personal Dashboard
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <nav
        aria-label="Navigasi utama"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {/* Main Filters */}
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
            Filter Utama
          </p>
          <ul className="space-y-1">
            {MAIN_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isSelected =
                activeView.type === "filter" && activeView.value === item.id;
              const count = counts[item.id];
              const isOverdueAlert = item.id === "overdue" && count > 0;
              const isTodayAlert = item.id === "today" && count > 0;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelect({ type: "filter", value: item.id })
                    }
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      isSelected
                        ? "bg-indigo-50 text-indigo-700 shadow-2xs dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected
                            ? "text-indigo-600 dark:text-indigo-400"
                            : isOverdueAlert
                              ? "text-rose-500 dark:text-rose-400"
                              : isTodayAlert
                                ? "text-amber-500 dark:text-amber-400"
                                : "text-slate-400 dark:text-slate-500"
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>

                    <span
                      className={`inline-flex min-w-[1.5rem] items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        isSelected
                          ? "bg-indigo-600 text-white dark:bg-indigo-500"
                          : isOverdueAlert
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                            : isTodayAlert
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Category Filters */}
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
            Kategori
          </p>
          <ul className="space-y-1">
            {TODO_CATEGORIES.map((category) => {
              const isSelected =
                activeView.type === "category" && activeView.value === category;
              const activeCount = counts.byCategory[category];
              const meta = CATEGORY_META[category];

              return (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelect({ type: "category", value: category })
                    }
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                      isSelected
                        ? "bg-indigo-50 text-indigo-700 shadow-2xs dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{category}</span>
                    </span>

                    <span
                      title={`${activeCount} tugas aktif`}
                      className={`inline-flex min-w-[1.5rem] items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        isSelected
                          ? "bg-indigo-600 text-white dark:bg-indigo-500"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {activeCount}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Bottom Progress Summary Card & Actions */}
      <div className="shrink-0 space-y-3 border-t border-slate-200/80 p-4 dark:border-slate-800">
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Progres Penyelesaian
            </span>
            <span className="font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
              {completionPercent}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {counts.completed} dari {counts.all} tugas selesai
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportJson}
            disabled={exportingJson}
            title="Unduh backup semua tugas dalam format JSON"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {exportingJson ? "Mengunduh..." : "Export JSON"}
            </span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {loggingOut ? "Keluar..." : "Keluar"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200/80 dark:lg:border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-r border-slate-200 shadow-2xl dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

