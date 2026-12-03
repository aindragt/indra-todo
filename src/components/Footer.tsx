import { Cloud, Download } from "lucide-react";

interface FooterProps {
  currentYear: number;
  onExportJson: () => void;
  exportingJson?: boolean;
}

export function Footer({
  currentYear,
  onExportJson,
  exportingJson = false,
}: FooterProps) {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2.5 px-4 pt-4 pb-24 text-xs text-slate-500 sm:flex-row sm:px-6 md:py-4 lg:px-8 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Indra Todo
          </span>
          <span aria-hidden="true">·</span>
          <span>&copy; {currentYear}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onExportJson}
            disabled={exportingJson}
            title="Unduh backup semua tugas dalam format JSON"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
          >
            <Download className="h-3 w-3" />
            <span>{exportingJson ? "Mengunduh..." : "Export JSON"}</span>
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
            <span
              className="h-1.5 w-1.5 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
            <Cloud className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <span>Cloud Sync</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

