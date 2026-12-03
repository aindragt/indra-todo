import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { error: "Unauthorized: Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const todos = await prisma.todo.findMany({
      orderBy: { id: "asc" },
    });

    const today = new Date().toISOString().slice(0, 10);
    const filename = `indra-todo-backup-${today}.json`;

    return new NextResponse(JSON.stringify(todos, null, 2) + "\n", {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data tugas untuk backup." },
      { status: 500 }
    );
  }
}

