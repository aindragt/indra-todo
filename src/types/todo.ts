export const TODO_PRIORITIES = ["HIGH", "MEDIUM", "LOW"] as const;
export type TodoPriority = (typeof TODO_PRIORITIES)[number];

export const TODO_CATEGORIES = [
  "Pribadi",
  "Project",
  "Kerja",
  "Belajar",
  "Lainnya",
] as const;
export type TodoCategory = (typeof TODO_CATEGORIES)[number];

export type MainFilter = "all" | "today" | "overdue" | "active" | "completed";

export type ActiveView =
  | { type: "filter"; value: MainFilter }
  | { type: "category"; value: TodoCategory };

export type PriorityFilter = "ALL" | TodoPriority;
export type TodoSort = "newest" | "priority" | "dueDate";

export interface SerializedTodo {
  id: number;
  title: string;
  notes: string | null;
  completed: boolean;
  priority: TodoPriority;
  category: TodoCategory;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TodoFormPayload {
  title: string;
  notes?: string | null;
  priority?: TodoPriority;
  category?: TodoCategory;
  dueDate?: string | null;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

export const PRIORITY_META: Record<
  TodoPriority,
  {
    label: string;
    rank: number;
    badgeClass: string;
    dotClass: string;
  }
> = {
  HIGH: {
    label: "Tinggi",
    rank: 3,
    badgeClass:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
    dotClass: "bg-rose-500",
  },
  MEDIUM: {
    label: "Sedang",
    rank: 2,
    badgeClass:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    dotClass: "bg-amber-500",
  },
  LOW: {
    label: "Rendah",
    rank: 1,
    badgeClass:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
  },
};

export const CATEGORY_META: Record<
  TodoCategory,
  {
    dotClass: string;
    badgeClass: string;
  }
> = {
  Pribadi: {
    dotClass: "bg-indigo-500",
    badgeClass:
      "border-indigo-200/80 bg-indigo-50/70 text-indigo-700 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-300",
  },
  Project: {
    dotClass: "bg-violet-500",
    badgeClass:
      "border-violet-200/80 bg-violet-50/70 text-violet-700 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300",
  },
  Kerja: {
    dotClass: "bg-sky-500",
    badgeClass:
      "border-sky-200/80 bg-sky-50/70 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300",
  },
  Belajar: {
    dotClass: "bg-teal-500",
    badgeClass:
      "border-teal-200/80 bg-teal-50/70 text-teal-700 dark:border-teal-500/25 dark:bg-teal-500/10 dark:text-teal-300",
  },
  Lainnya: {
    dotClass: "bg-slate-400",
    badgeClass:
      "border-slate-200 bg-slate-100/80 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
};

export function normalizePriority(value: string | undefined | null): TodoPriority {
  if (value === "HIGH" || value === "MEDIUM" || value === "LOW") {
    return value;
  }
  return "MEDIUM";
}

export function normalizeCategory(value: string | undefined | null): TodoCategory {
  if (
    value === "Pribadi" ||
    value === "Project" ||
    value === "Kerja" ||
    value === "Belajar" ||
    value === "Lainnya"
  ) {
    return value;
  }
  return "Pribadi";
}
