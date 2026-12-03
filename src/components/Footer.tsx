import { Database } from "lucide-react";

interface FooterProps {
  currentYear: number;
}

export function Footer({ currentYear }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Indra Todo
          </span>
          <span aria-hidden="true">·</span>
          <span>&copy; {currentYear}</span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
          <span
            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          <Database className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <span>Local SQLite</span>
        </div>
      </div>
    </footer>
  );
}

