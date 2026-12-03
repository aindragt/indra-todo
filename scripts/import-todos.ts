import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "../src/generated/prisma";

interface BackupTodo {
  id?: number;
  title: string;
  notes?: string | null;
  completed?: boolean;
  priority?: string;
  category?: string;
  dueDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const prisma = new PrismaClient();

function parseDateOrNull(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseDateOrNow(value: string | undefined): Date {
  if (!value) return new Date();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  if (
    !databaseUrl.startsWith("postgres://") &&
    !databaseUrl.startsWith("postgresql://")
  ) {
    throw new Error(
      "DATABASE_URL harus menggunakan connection string PostgreSQL (postgres:// atau postgresql://) sebelum menjalankan import."
    );
  }

  const backupPath = path.resolve(process.cwd(), "backup-todos.json");
  if (!fs.existsSync(backupPath)) {
    throw new Error(`File backup tidak ditemukan di ${backupPath}`);
  }

  const existingCount = await prisma.todo.count();
  if (existingCount > 0) {
    console.log(
      `Tabel Todo sudah berisi ${existingCount} tugas. Import dibatalkan agar tidak terjadi duplikasi data.`
    );
    return;
  }

  const raw = fs.readFileSync(backupPath, "utf8");
  const parsed: unknown = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error("Format backup-todos.json tidak valid (harus berupa array).");
  }

  const todos = [...(parsed as BackupTodo[])].sort(
    (a, b) => (a.id ?? 0) - (b.id ?? 0)
  );

  if (todos.length === 0) {
    console.log("File backup-todos.json kosong. Tidak ada tugas untuk diimpor.");
    return;
  }

  const result = await prisma.todo.createMany({
    data: todos.map((todo) => ({
      title: String(todo.title),
      notes: todo.notes ?? null,
      completed: Boolean(todo.completed),
      priority: todo.priority ?? "MEDIUM",
      category: todo.category ?? "Pribadi",
      dueDate: parseDateOrNull(todo.dueDate),
      createdAt: parseDateOrNow(todo.createdAt),
      updatedAt: parseDateOrNow(todo.updatedAt),
    })),
  });

  console.log(
    `Berhasil mengimpor ${result.count} tugas ke database PostgreSQL.`
  );
}

main()
  .catch((error) => {
    console.error("Gagal mengimpor data tugas:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

