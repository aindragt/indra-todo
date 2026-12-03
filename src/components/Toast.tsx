"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  kind: "success" | "error";
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isError = toast.kind === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-xl border px-3.5 py-3 shadow-lg backdrop-blur-md transition-all md:inset-x-auto md:right-6 md:bottom-6 md:mx-0 md:max-w-sm ${
        isError
          ? "border-rose-200/90 bg-rose-50/95 text-rose-900 dark:border-rose-500/40 dark:bg-slate-900/95 dark:text-rose-100"
          : "border-slate-200 bg-white/95 text-slate-800 dark:border-slate-700 dark:bg-slate-800/95 dark:text-slate-100"
      }`}
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
      )}

      <span className="flex-1 text-xs font-medium leading-snug">
        {toast.text}
      </span>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition sm:h-6 sm:w-6 ${
          isError
            ? "text-rose-500 hover:bg-rose-100 hover:text-rose-700 dark:text-rose-300 dark:hover:bg-rose-500/20 dark:hover:text-rose-100"
            : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
        }`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

