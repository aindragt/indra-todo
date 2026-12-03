"use client";

import {
  useActionState,
  useCallback,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertCircle,
  CheckSquare,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Moon,
  Sun,
} from "lucide-react";
import { loginAction, type LoginActionState } from "@/app/auth-actions";

const THEME_STORAGE_KEY = "indra-todo-theme";
const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  function handleStorage(e: StorageEvent) {
    if (e.key === THEME_STORAGE_KEY) {
      if (e.newValue === "dark") {
        document.documentElement.classList.add("dark");
      } else if (e.newValue === "light") {
        document.documentElement.classList.remove("dark");
      }
      callback();
    }
  }
  window.addEventListener("storage", handleStorage);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): null {
  return null;
}

function setDocumentTheme(next: "dark" | "light") {
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in restricted environments
  }
  themeListeners.forEach((listener) => listener());
}

const INITIAL_STATE: LoginActionState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);

  const currentTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const handleToggleTheme = useCallback(() => {
    const next = currentTheme === "dark" ? "light" : "dark";
    setDocumentTheme(next);
  }, [currentTheme]);

  const isDark = currentTheme === "dark";
  const themeReady = currentTheme !== null;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top-right Theme Toggle */}
      <div className="fixed top-4 right-4 z-10">
        <button
          type="button"
          onClick={handleToggleTheme}
          aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
          title={isDark ? "Mode Terang" : "Mode Gelap"}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
        >
          {themeReady ? (
            isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )
          ) : (
            <Moon className="h-4 w-4 opacity-50" />
          )}
        </button>
      </div>

      {/* Centered Login Card */}
      <div className="w-full max-w-sm">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <CheckSquare className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Indra Todo
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Masukkan password pribadi untuk membuka dashboard tugas Anda.
            </p>
          </div>

          {/* Login Form */}
          <form action={formAction} className="mt-6 space-y-4">
            {state.error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{state.error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoFocus
                  autoComplete="current-password"
                  disabled={isPending}
                  placeholder="Masukkan password..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-10 pl-10 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  className="absolute right-2.5 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs shadow-indigo-500/25 transition hover:bg-indigo-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:ring-offset-slate-900"
            >
              <LogIn className="h-4 w-4" />
              <span>{isPending ? "Memverifikasi..." : "Masuk"}</span>
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
          Akses pribadi · Sesi aktif selama 30 hari
        </p>
      </div>
    </div>
  );
}

