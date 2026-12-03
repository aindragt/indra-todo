"use server";

import { redirect } from "next/navigation";
import {
  clearSession,
  createSession,
  verifyAppPassword,
} from "@/lib/auth";

export interface LoginActionState {
  error: string | null;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const password = String(formData.get("password") ?? "");

  if (!password) {
    return { error: "Masukkan password terlebih dahulu." };
  }

  if (!process.env.APP_PASSWORD || !process.env.AUTH_SECRET?.trim()) {
    return {
      error:
        "Konfigurasi server belum lengkap (APP_PASSWORD / AUTH_SECRET belum diisi).",
    };
  }

  const valid = await verifyAppPassword(password);
  if (!valid) {
    return { error: "Password salah. Silakan coba lagi." };
  }

  await createSession();
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}

