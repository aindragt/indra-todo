import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { TodoApp } from "@/components/todo-app";
import type { TodoItem } from "@/types/todo";

async function TodoLoader() {
  await connection();

  const todos = await prisma.todo.findMany({
    orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
  });

  const serializedTodos: TodoItem[] = todos.map((todo) => ({
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    createdAt: todo.createdAt.toISOString(),
    updatedAt: todo.updatedAt.toISOString(),
  }));

  return <TodoApp initialTodos={serializedTodos} />;
}

function TodoSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-36 rounded-lg bg-zinc-200" />
          <div className="h-4 w-60 rounded-md bg-zinc-200/70" />
        </div>
        <div className="h-7 w-20 rounded-full bg-zinc-200" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-zinc-100 p-4">
          <div className="h-10 flex-1 rounded-xl bg-zinc-100" />
          <div className="h-10 w-24 rounded-xl bg-zinc-200" />
        </div>
        <div className="border-b border-zinc-100 bg-zinc-50/50 px-4 py-2.5">
          <div className="h-9 w-full rounded-xl bg-zinc-200/60" />
        </div>
        <div className="divide-y divide-zinc-100">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3 px-4 py-4">
              <div className="h-5 w-5 rounded-full bg-zinc-200" />
              <div className="h-4 flex-1 rounded bg-zinc-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-lg px-4 py-10 sm:py-16">
      <Suspense fallback={<TodoSkeleton />}>
        <TodoLoader />
      </Suspense>
    </main>
  );
}
