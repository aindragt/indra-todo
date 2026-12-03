"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeTodo } from "@/lib/serialize";
import {
  normalizeCategory,
  normalizePriority,
  type ActionResult,
  type SerializedTodo,
  type TodoFormPayload,
} from "@/types/todo";

const MAX_TITLE_LENGTH = 200;
const MAX_NOTES_LENGTH = 2000;

function parseDueDate(raw: string | null | undefined): {
  valid: boolean;
  date: Date | null;
} {
  if (!raw || !raw.trim()) {
    return { valid: true, date: null };
  }

  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return { valid: false, date: null };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return { valid: false, date: null };
  }

  return { valid: true, date };
}

function validatePayload(input: TodoFormPayload):
  | {
      ok: true;
      data: {
        title: string;
        notes: string | null;
        priority: string;
        category: string;
        dueDate: Date | null;
      };
    }
  | { ok: false; error: string } {
  const title = input.title?.trim() ?? "";
  if (!title) {
    return { ok: false, error: "Judul tugas tidak boleh kosong." };
  }
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      ok: false,
      error: `Judul tugas maksimal ${MAX_TITLE_LENGTH} karakter.`,
    };
  }

  const rawNotes = input.notes?.trim() ?? "";
  if (rawNotes.length > MAX_NOTES_LENGTH) {
    return {
      ok: false,
      error: `Catatan maksimal ${MAX_NOTES_LENGTH} karakter.`,
    };
  }

  const parsedDueDate = parseDueDate(input.dueDate);
  if (!parsedDueDate.valid) {
    return { ok: false, error: "Format tanggal deadline tidak valid." };
  }

  return {
    ok: true,
    data: {
      title,
      notes: rawNotes.length > 0 ? rawNotes : null,
      priority: normalizePriority(input.priority),
      category: normalizeCategory(input.category),
      dueDate: parsedDueDate.date,
    },
  };
}

export async function addTodo(
  input: TodoFormPayload
): Promise<ActionResult<SerializedTodo>> {
  await requireAuth();

  const validated = validatePayload(input);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  try {
    const created = await prisma.todo.create({
      data: validated.data,
    });

    revalidatePath("/");
    return { ok: true, data: serializeTodo(created) };
  } catch {
    return { ok: false, error: "Gagal menambahkan tugas. Silakan coba lagi." };
  }
}

export async function updateTodo(
  id: number,
  input: TodoFormPayload
): Promise<ActionResult<SerializedTodo>> {
  await requireAuth();

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "ID tugas tidak valid." };
  }

  const validated = validatePayload(input);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  try {
    const existing = await prisma.todo.findUnique({ where: { id } });
    if (!existing) {
      return { ok: false, error: "Tugas tidak ditemukan." };
    }

    const updated = await prisma.todo.update({
      where: { id },
      data: validated.data,
    });

    revalidatePath("/");
    return { ok: true, data: serializeTodo(updated) };
  } catch {
    return {
      ok: false,
      error: "Gagal menyimpan perubahan tugas. Silakan coba lagi.",
    };
  }
}

export async function toggleTodo(
  id: number,
  completed: boolean
): Promise<ActionResult> {
  await requireAuth();

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "ID tugas tidak valid." };
  }

  try {
    await prisma.todo.updateMany({
      where: { id },
      data: { completed },
    });

    revalidatePath("/");
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Gagal memperbarui status tugas. Silakan coba lagi.",
    };
  }
}

export async function deleteTodo(id: number): Promise<ActionResult> {
  await requireAuth();

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "ID tugas tidak valid." };
  }

  try {
    await prisma.todo.deleteMany({
      where: { id },
    });

    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menghapus tugas. Silakan coba lagi." };
  }
}

export async function clearCompletedTodos(): Promise<
  ActionResult<{ deletedCount: number }>
> {
  await requireAuth();

  try {
    const result = await prisma.todo.deleteMany({
      where: { completed: true },
    });

    revalidatePath("/");
    return { ok: true, data: { deletedCount: result.count } };
  } catch {
    return {
      ok: false,
      error: "Gagal menghapus tugas yang selesai. Silakan coba lagi.",
    };
  }
}
