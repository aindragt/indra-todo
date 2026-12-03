"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const MAX_TITLE_LENGTH = 200;

export async function createTodo(title: string): Promise<ActionResult> {
  const trimmed = title.trim();

  if (!trimmed) {
    return { ok: false, error: "Judul tugas tidak boleh kosong." };
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      ok: false,
      error: `Judul tugas maksimal ${MAX_TITLE_LENGTH} karakter.`,
    };
  }

  try {
    await prisma.todo.create({
      data: {
        title: trimmed,
      },
    });

    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menambahkan tugas. Silakan coba lagi." };
  }
}

export async function toggleTodo(
  id: string,
  completed: boolean
): Promise<ActionResult> {
  if (!id) {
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

export async function updateTodoTitle(
  id: string,
  title: string
): Promise<ActionResult> {
  const trimmed = title.trim();

  if (!id) {
    return { ok: false, error: "ID tugas tidak valid." };
  }

  if (!trimmed) {
    return { ok: false, error: "Judul tugas tidak boleh kosong." };
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      ok: false,
      error: `Judul tugas maksimal ${MAX_TITLE_LENGTH} karakter.`,
    };
  }

  try {
    await prisma.todo.updateMany({
      where: { id },
      data: { title: trimmed },
    });

    revalidatePath("/");
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Gagal menyimpan perubahan tugas. Silakan coba lagi.",
    };
  }
}

export async function deleteTodo(id: string): Promise<ActionResult> {
  if (!id) {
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

