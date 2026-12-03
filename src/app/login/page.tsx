import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Masuk — Indra Todo",
  description: "Halaman login pribadi untuk mengakses dashboard Indra Todo.",
};

async function LoginGate() {
  if (await isAuthenticated()) {
    redirect("/");
  }

  return <LoginForm />;
}

function LoginSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm animate-pulse dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="mx-auto mt-4 h-5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mx-auto mt-2 h-3.5 w-52 rounded bg-slate-100 dark:bg-slate-800/70" />
        <div className="mt-6 space-y-4">
          <div className="h-11 w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-11 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginGate />
    </Suspense>
  );
}

