import type { Todo } from "@/generated/prisma";
import {
  normalizeCategory,
  normalizePriority,
  type SerializedTodo,
} from "@/types/todo";

export function serializeTodo(todo: Todo): SerializedTodo {
  return {
    id: todo.id,
    title: todo.title,
    notes: todo.notes ?? null,
    completed: todo.completed,
    priority: normalizePriority(todo.priority),
    category: normalizeCategory(todo.category),
    dueDate: todo.dueDate ? todo.dueDate.toISOString() : null,
    createdAt: todo.createdAt.toISOString(),
    updatedAt: todo.updatedAt.toISOString(),
  };
}
