import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DashboardShell } from "@/components/DashboardShell";
import { isAuthenticated } from "@/lib/auth";
import { getLocalDateKey } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { serializeTodo } from "@/lib/serialize";

async function DashboardLoader() {
  await connection();

  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  const todos = await prisma.todo.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  const serializedTodos = todos.map(serializeTodo);
  const initialTodayKey = getLocalDateKey(new Date());

  return (
    <DashboardShell
      initialTodos={serializedTodos}
      initialTodayKey={initialTodayKey}
    />
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar skeleton */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white p-5 lg:block dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 animate-pulse">
          <div className="h-9 w-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1.5">
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
        <div className="mt-8 space-y-2.5 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-9 w-full rounded-xl bg-slate-100 dark:bg-slate-800/70"
            />
          ))}
        </div>
      </aside>

      {/* Main area skeleton */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-16 border-b border-slate-200/80 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex max-w-6xl items-center justify-between animate-pulse">
            <div className="h-6 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="flex items-center gap-2.5">
              <div className="hidden h-9 w-64 rounded-xl bg-slate-100 md:block dark:bg-slate-800" />
              <div className="h-9 w-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pt-6 pb-24 sm:px-6 md:pb-8 lg:px-8 animate-pulse">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
          <div className="h-14 rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-72 rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900" />
        </main>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardLoader />
    </Suspense>
  );
}
