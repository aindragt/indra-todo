"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown,
  ClipboardCheck,
  Filter,
  Inbox,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  addTodo,
  clearCompletedTodos,
  deleteTodo,
  toggleTodo,
  updateTodo,
} from "@/app/actions";
import { logoutAction } from "@/app/auth-actions";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { QuickAddForm } from "@/components/QuickAddForm";
import { Sidebar, type SidebarCounts } from "@/components/Sidebar";
import { StatsCards } from "@/components/StatsCards";
import { Toast, type ToastMessage } from "@/components/Toast";
import { TodoItem } from "@/components/TodoItem";
import { TodoModal } from "@/components/TodoModal";
import {
  extractDateKey,
  formatDateKeyId,
  getLocalDateKey,
  isDueToday,
  isOverdue,
} from "@/lib/date";
import {
  PRIORITY_META,
  type ActiveView,
  type MainFilter,
  type PriorityFilter,
  type SerializedTodo,
  type TodoCategory,
  type TodoFormPayload,
  type TodoSort,
} from "@/types/todo";

interface DashboardShellProps {
  initialTodos: SerializedTodo[];
  initialTodayKey: string;
}

type OptimisticAction =
  | { type: "add"; todo: SerializedTodo }
  | { type: "update"; id: number; payload: TodoFormPayload; updatedAt: string }
  | { type: "toggle"; id: number; completed: boolean }
  | { type: "delete"; id: number }
  | { type: "clearCompleted" };

type ModalState =
  | { open: false }
  | { open: true; mode: "create" }
  | { open: true; mode: "edit"; todo: SerializedTodo };

const THEME_STORAGE_KEY = "indra-todo-theme";
const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  function handleStorage(e: StorageEvent) {
    if (e.key === THEME_STORAGE_KEY) {
      if (e.newValue === "dark") {
        document.documentElement.classList.add("dark");
      } else if (e.newValue === "light") {
        document.documentElement.classList.remove("dark");
      }
      callback();
    }
  }
  window.addEventListener("storage", handleStorage);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): null {
  return null;
}

function setDocumentTheme(next: "dark" | "light") {
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in restricted environments
  }
  themeListeners.forEach((listener) => listener());
}

function optimisticReducer(
  state: SerializedTodo[],
  action: OptimisticAction
): SerializedTodo[] {
  switch (action.type) {
    case "add":
      return [action.todo, ...state];
    case "update":
      return state.map((todo) =>
        todo.id === action.id
          ? {
            ...todo,
            title: action.payload.title.trim(),
            notes: action.payload.notes?.trim() || null,
            priority: action.payload.priority ?? todo.priority,
            category: action.payload.category ?? todo.category,
            dueDate: action.payload.dueDate
              ? `${action.payload.dueDate}T00:00:00.000Z`
              : null,
            updatedAt: action.updatedAt,
          }
          : todo
      );
    case "toggle":
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, completed: action.completed } : todo
      );
    case "delete":
      return state.filter((todo) => todo.id !== action.id);
    case "clearCompleted":
      return state.filter((todo) => !todo.completed);
    default:
      return state;
  }
}

const MAIN_FILTER_TITLES: Record<MainFilter, string> = {
  all: "Semua Tugas",
  today: "Hari Ini",
  overdue: "Terlewat",
  active: "Tugas Aktif",
  completed: "Tugas Selesai",
};

export function DashboardShell({
  initialTodos,
  initialTodayKey,
}: DashboardShellProps) {
  const [activeView, setActiveView] = useState<ActiveView>({
    type: "filter",
    value: "all",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("ALL");
  const [sortBy, setSortBy] = useState<TodoSort>("newest");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [modalState, setModalState] = useState<ModalState>({ open: false });
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [exportingJson, setExportingJson] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [todayKey, setTodayKey] = useState(initialTodayKey);

  const router = useRouter();
  const [, startTransition] = useTransition();
  const tempIdRef = useRef(-1);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [optimisticTodos, dispatchOptimistic] = useOptimistic(
    initialTodos,
    optimisticReducer
  );

  const currentTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  // Keep todayKey synced with local browser clock (including midnight rollover)
  useEffect(() => {
    const syncToday = () => {
      const localKey = getLocalDateKey(new Date());
      setTodayKey((prev) => (prev === localKey ? prev : localKey));
    };

    const initialTimer = setTimeout(syncToday, 0);
    const interval = setInterval(syncToday, 60_000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((kind: "success" | "error", text: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), kind, text });
    toastTimerRef.current = setTimeout(
      () => {
        setToast(null);
      },
      kind === "error" ? 4500 : 3200
    );
  }, []);

  const handleToggleTheme = useCallback(() => {
    const next = currentTheme === "dark" ? "light" : "dark";
    setDocumentTheme(next);
  }, [currentTheme]);

  const handleActionError = useCallback(
    (error: unknown, fallbackMessage: string) => {
      const message =
        error instanceof Error ? error.message : fallbackMessage;
      if (message.toLowerCase().includes("unauthorized")) {
        showToast("error", "Sesi berakhir. Mengalihkan ke halaman login...");
        router.replace("/login");
        return;
      }
      showToast(
        "error",
        `${fallbackMessage} Koneksi bermasalah, perubahan dibatalkan.`
      );
    },
    [router, showToast]
  );

  const handleLogout = useCallback(() => {
    if (loggingOut) return;
    setLoggingOut(true);
    startTransition(async () => {
      try {
        await logoutAction();
      } catch {
        setLoggingOut(false);
        router.replace("/login");
      }
    });
  }, [loggingOut, router]);

  const handleExportJson = useCallback(async () => {
    if (exportingJson) return;
    setExportingJson(true);

    try {
      const response = await fetch("/api/export", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401 || response.redirected) {
        showToast("error", "Sesi berakhir. Mengalihkan ke halaman login...");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        showToast("error", "Gagal mengunduh backup JSON.");
        return;
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") ?? "";
      const filenameMatch = /filename="([^"]+)"/.exec(disposition);
      const filename =
        filenameMatch?.[1] ?? `indra-todo-backup-${todayKey}.json`;

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);

      showToast("success", `Backup berhasil diunduh (${filename}).`);
    } catch {
      showToast("error", "Terjadi kesalahan saat mengunduh backup JSON.");
    } finally {
      setExportingJson(false);
    }
  }, [exportingJson, router, showToast, todayKey]);

  // Compute all counts for Sidebar & KPI cards
  const { counts, highPriorityActive } = useMemo(() => {
    const byCategory: Record<TodoCategory, number> = {
      Pribadi: 0,
      Project: 0,
      Kerja: 0,
      Belajar: 0,
      Lainnya: 0,
    };

    let today = 0;
    let overdue = 0;
    let active = 0;
    let completed = 0;
    let highPriority = 0;

    for (const todo of optimisticTodos) {
      if (todo.completed) {
        completed += 1;
      } else {
        active += 1;
        byCategory[todo.category] = (byCategory[todo.category] ?? 0) + 1;
        if (todo.priority === "HIGH") {
          highPriority += 1;
        }
      }

      if (isDueToday(todo.dueDate, todayKey)) {
        today += 1;
      }

      if (isOverdue(todo.dueDate, todo.completed, todayKey)) {
        overdue += 1;
      }
    }

    const sidebarCounts: SidebarCounts = {
      all: optimisticTodos.length,
      today,
      overdue,
      active,
      completed,
      byCategory,
    };

    return { counts: sidebarCounts, highPriorityActive: highPriority };
  }, [optimisticTodos, todayKey]);

  // Filter and sort displayed todos
  const displayedTodos = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    const filtered = optimisticTodos.filter((todo) => {
      // View filter
      if (activeView.type === "filter") {
        if (activeView.value === "today" && !isDueToday(todo.dueDate, todayKey)) {
          return false;
        }
        if (
          activeView.value === "overdue" &&
          !isOverdue(todo.dueDate, todo.completed, todayKey)
        ) {
          return false;
        }
        if (activeView.value === "active" && todo.completed) {
          return false;
        }
        if (activeView.value === "completed" && !todo.completed) {
          return false;
        }
      } else if (todo.category !== activeView.value) {
        return false;
      }

      // Priority filter
      if (priorityFilter !== "ALL" && todo.priority !== priorityFilter) {
        return false;
      }

      // Real-time search across title and notes
      if (normalizedSearch) {
        const inTitle = todo.title.toLowerCase().includes(normalizedSearch);
        const inNotes = (todo.notes ?? "")
          .toLowerCase()
          .includes(normalizedSearch);
        if (!inTitle && !inNotes) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "priority") {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        const rankDiff =
          PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank;
        if (rankDiff !== 0) return rankDiff;

        const aDue = extractDateKey(a.dueDate);
        const bDue = extractDateKey(b.dueDate);
        if (aDue && bDue && aDue !== bDue) return aDue.localeCompare(bDue);
        if (aDue && !bDue) return -1;
        if (!aDue && bDue) return 1;

        return b.createdAt.localeCompare(a.createdAt);
      }

      if (sortBy === "dueDate") {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        const aDue = extractDateKey(a.dueDate);
        const bDue = extractDateKey(b.dueDate);
        if (aDue && bDue && aDue !== bDue) {
          return aDue.localeCompare(bDue);
        }
        if (aDue && !bDue) return -1;
        if (!aDue && bDue) return 1;

        const rankDiff =
          PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank;
        if (rankDiff !== 0) return rankDiff;

        return b.createdAt.localeCompare(a.createdAt);
      }

      // Default: "newest"
      if ((a.id < 0) !== (b.id < 0)) {
        return a.id < 0 ? -1 : 1;
      }
      const createdDiff = b.createdAt.localeCompare(a.createdAt);
      if (createdDiff !== 0) return createdDiff;
      return b.id - a.id;
    });
  }, [optimisticTodos, activeView, priorityFilter, searchQuery, sortBy, todayKey]);

  // Action Handlers (Instant Optimistic UI with automatic rollback on failure)
  function handleAddTodo(payload: TodoFormPayload) {
    const nowIso = new Date().toISOString();
    const seq = Math.abs(tempIdRef.current--);
    const tempId = -(Math.floor(Math.random() * 900_000) + 100_000 + seq);
    const tempTodo: SerializedTodo = {
      id: tempId,
      title: payload.title.trim(),
      notes: payload.notes?.trim() || null,
      completed: false,
      priority: payload.priority ?? "MEDIUM",
      category: payload.category ?? "Pribadi",
      dueDate: payload.dueDate ? `${payload.dueDate}T00:00:00.000Z` : null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    startTransition(async () => {
      dispatchOptimistic({ type: "add", todo: tempTodo });
      try {
        const result = await addTodo(payload);
        if (!result.ok) {
          showToast(
            "error",
            result.error ?? "Gagal menambahkan tugas. Perubahan dibatalkan."
          );
        }
      } catch (error) {
        handleActionError(error, "Gagal menambahkan tugas.");
      }
    });
  }

  function handleUpdateTodo(id: number, payload: TodoFormPayload) {
    if (id <= 0) return;

    startTransition(async () => {
      dispatchOptimistic({
        type: "update",
        id,
        payload,
        updatedAt: new Date().toISOString(),
      });
      try {
        const result = await updateTodo(id, payload);
        if (!result.ok) {
          showToast(
            "error",
            result.error ?? "Gagal memperbarui tugas. Perubahan dibatalkan."
          );
        }
      } catch (error) {
        handleActionError(error, "Gagal memperbarui tugas.");
      }
    });
  }

  function handleToggleTodo(id: number, completed: boolean) {
    if (id <= 0) return;

    startTransition(async () => {
      dispatchOptimistic({ type: "toggle", id, completed });
      try {
        const result = await toggleTodo(id, completed);
        if (!result.ok) {
          showToast(
            "error",
            result.error ??
            "Gagal memperbarui status tugas. Perubahan dibatalkan."
          );
        }
      } catch (error) {
        handleActionError(error, "Gagal memperbarui status tugas.");
      }
    });
  }

  function handleDeleteTodo(id: number) {
    if (id <= 0) return;

    startTransition(async () => {
      dispatchOptimistic({ type: "delete", id });
      try {
        const result = await deleteTodo(id);
        if (!result.ok) {
          showToast(
            "error",
            result.error ?? "Gagal menghapus tugas. Perubahan dibatalkan."
          );
        }
      } catch (error) {
        handleActionError(error, "Gagal menghapus tugas.");
      }
    });
  }

  function handleConfirmClearCompleted() {
    setConfirmClearOpen(false);
    startTransition(async () => {
      dispatchOptimistic({ type: "clearCompleted" });
      try {
        const result = await clearCompletedTodos();
        if (result.ok) {
          const removed = result.data?.deletedCount ?? 0;
          showToast(
            "success",
            removed > 0
              ? `${removed} tugas selesai berhasil dihapus.`
              : "Tidak ada tugas selesai untuk dihapus."
          );
        } else {
          showToast(
            "error",
            result.error ??
            "Gagal menghapus tugas yang selesai. Perubahan dibatalkan."
          );
        }
      } catch (error) {
        handleActionError(error, "Gagal menghapus tugas yang selesai.");
      }
    });
  }

  const pageTitle =
    activeView.type === "filter"
      ? MAIN_FILTER_TITLES[activeView.value]
      : `Kategori: ${activeView.value}`;

  const pageSubtitle = `${formatDateKeyId(todayKey)} · ${displayedTodos.length} tugas ditampilkan`;
  const defaultCategory: TodoCategory =
    activeView.type === "category" ? activeView.value : "Pribadi";
  const hasSecondaryFilters =
    Boolean(searchQuery.trim()) || priorityFilter !== "ALL";
  const currentYear = Number(todayKey.slice(0, 4)) || 2026;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        counts={counts}
        mobileOpen={mobileSidebarOpen}
        onSelectView={setActiveView}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onExportJson={() => void handleExportJson()}
        exportingJson={exportingJson}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />

      {/* Right Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Navbar */}
        <Navbar
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onOpenNewTodoModal={() => setModalState({ open: true, mode: "create" })}
          isDark={currentTheme === "dark"}
          themeReady={currentTheme !== null}
          onToggleTheme={handleToggleTheme}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pt-6 pb-24 sm:px-6 md:pb-8 lg:px-8">
          {/* 4 KPI Stat Cards */}
          <StatsCards
            total={counts.all}
            active={counts.active}
            completed={counts.completed}
            highPriorityActive={highPriorityActive}
            todayCount={counts.today}
            overdueCount={counts.overdue}
            activeView={activeView}
            onSelectView={setActiveView}
          />

          {/* Quick Add Bar */}
          <QuickAddForm
            defaultCategory={defaultCategory}
            todayKey={todayKey}
            onAdd={handleAddTodo}
          />

          {/* Task List Section */}
          <section
            aria-label="Daftar tugas"
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          >
            {/* Toolbar Daftar Tugas */}
            <div className="flex flex-col gap-3 border-b border-slate-200/80 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-slate-800 dark:bg-slate-900/80">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {displayedTodos.length} Tugas
                </span>

                {activeView.type === "category" && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {activeView.value}
                  </span>
                )}

                {hasSecondaryFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setPriorityFilter("ALL");
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-300/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset filter
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Dropdown Urutkan */}
                <div className="relative flex flex-1 items-center sm:flex-initial">
                  <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <select
                    aria-label="Urutkan tugas"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as TodoSort)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-7 pl-8 text-base font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-8 sm:w-auto sm:text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="newest">Urutkan: Terbaru</option>
                    <option value="priority">
                      Urutkan: Prioritas Tertinggi
                    </option>
                    <option value="dueDate">Urutkan: Deadline Terdekat</option>
                  </select>
                </div>

                {/* Dropdown Filter Prioritas */}
                <div className="relative flex flex-1 items-center sm:flex-initial">
                  <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <select
                    aria-label="Filter prioritas"
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(e.target.value as PriorityFilter)
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-7 pl-8 text-base font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:h-8 sm:w-auto sm:text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="ALL">Prioritas: Semua</option>
                    <option value="HIGH">Prioritas: Tinggi</option>
                    <option value="MEDIUM">Prioritas: Sedang</option>
                    <option value="LOW">Prioritas: Rendah</option>
                  </select>
                </div>

                {/* Tombol Hapus yang Selesai */}
                <button
                  type="button"
                  disabled={counts.completed === 0}
                  onClick={() => setConfirmClearOpen(true)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-rose-200/90 bg-rose-50/70 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 sm:h-8 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 dark:disabled:border-slate-800 dark:disabled:bg-slate-800/50 dark:disabled:text-slate-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus yang Selesai</span>
                  {counts.completed > 0 && (
                    <span className="rounded-full bg-rose-200/80 px-1.5 py-0.2 text-[10px] font-bold tabular-nums dark:bg-rose-500/30">
                      {counts.completed}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Task Items or Empty State */}
            {displayedTodos.length > 0 ? (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {displayedTodos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    todayKey={todayKey}
                    isPending={todo.id < 0}
                    onToggle={handleToggleTodo}
                    onEdit={(selected) =>
                      setModalState({
                        open: true,
                        mode: "edit",
                        todo: selected,
                      })
                    }
                    onDelete={handleDeleteTodo}
                  />
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                  {activeView.type === "filter" &&
                    activeView.value === "overdue" ? (
                    <ClipboardCheck className="h-6 w-6 text-emerald-500" />
                  ) : (
                    <Inbox className="h-6 w-6" />
                  )}
                </div>

                <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {counts.all === 0
                    ? "Belum ada tugas tersimpan"
                    : hasSecondaryFilters
                      ? "Tidak ada tugas yang cocok"
                      : activeView.type === "filter" &&
                        activeView.value === "overdue"
                        ? "Tidak ada tugas terlewat"
                        : activeView.type === "filter" &&
                          activeView.value === "today"
                          ? "Tidak ada tenggat hari ini"
                          : activeView.type === "filter" &&
                            activeView.value === "completed"
                            ? "Belum ada tugas yang selesai"
                            : "Daftar tugas ini masih kosong"}
                </h3>

                <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {counts.all === 0
                    ? "Mulai tambahkan tugas pertama Anda lewat kolom tambah cepat di atas atau tombol Tugas Baru."
                    : hasSecondaryFilters
                      ? "Coba ubah kata kunci pencarian atau reset filter prioritas untuk melihat tugas lainnya."
                      : activeView.type === "filter" &&
                        activeView.value === "overdue"
                        ? "Semua deadline Anda terjaga dengan baik. Kerja bagus!"
                        : "Tambahkan tugas baru atau pilih filter lain di sidebar."}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {hasSecondaryFilters ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setPriorityFilter("ALL");
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Pencarian &amp; Filter
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setModalState({ open: true, mode: "create" })
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Tugas Baru
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </main>

        {/* Minimalist Footer */}
        <Footer
          currentYear={currentYear}
          onExportJson={() => void handleExportJson()}
          exportingJson={exportingJson}
        />
      </div>

      {/* Add / Edit Modal */}
      {modalState.open && (
        <TodoModal
          key={
            modalState.mode === "edit"
              ? `edit-${modalState.todo.id}`
              : `create-${defaultCategory}`
          }
          mode={modalState.mode}
          initialTodo={modalState.mode === "edit" ? modalState.todo : null}
          defaultCategory={defaultCategory}
          todayKey={todayKey}
          onClose={() => setModalState({ open: false })}
          onSubmit={(payload) =>
            modalState.mode === "edit"
              ? handleUpdateTodo(modalState.todo.id, payload)
              : handleAddTodo(payload)
          }
        />
      )}

      {/* Confirmation Dialog for Clearing Completed Todos */}
      {confirmClearOpen && (
        <ConfirmDialog
          title="Hapus semua tugas yang selesai?"
          description={`Sebanyak ${counts.completed} tugas yang sudah selesai akan dihapus permanen dari database.`}
          confirmLabel="Ya, Hapus Semua"
          onCancel={() => setConfirmClearOpen(false)}
          onConfirm={handleConfirmClearCompleted}
        />
      )}

      {/* Mobile Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={() => setModalState({ open: true, mode: "create" })}
        aria-label="Tambah tugas baru"
        title="Tambah tugas baru"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 touch-manipulation items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/35 transition hover:bg-indigo-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 md:hidden dark:bg-indigo-500 dark:shadow-indigo-500/30 dark:hover:bg-indigo-400 dark:focus-visible:ring-offset-slate-950"
      >
        <Plus className="h-6 w-6 stroke-[2.5]" />
      </button>

      {/* Toast Notification */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
