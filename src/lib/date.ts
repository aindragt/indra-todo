const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, offsetDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + offsetDays));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function extractDateKey(isoString: string | null | undefined): string | null {
  if (!isoString) return null;
  const key = isoString.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(key) ? key : null;
}

export function isDueToday(dueDateIso: string | null, todayKey: string): boolean {
  const key = extractDateKey(dueDateIso);
  return key !== null && key === todayKey;
}

export function isOverdue(
  dueDateIso: string | null,
  completed: boolean,
  todayKey: string
): boolean {
  if (completed) return false;
  const key = extractDateKey(dueDateIso);
  return key !== null && key < todayKey;
}

export function formatDateKeyId(dateKey: string): string {
  const [yearStr, monthStr, dayStr] = dateKey.split("-");
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  const monthName = MONTHS_ID[monthIdx] ?? monthStr;
  return `${day} ${monthName} ${yearStr}`;
}

export type DueStatus = "none" | "overdue" | "today" | "upcoming" | "completed";

export function getDueDateDisplay(
  dueDateIso: string | null,
  completed: boolean,
  todayKey: string
): { status: DueStatus; label: string; fullDate: string } | null {
  const key = extractDateKey(dueDateIso);
  if (!key) return null;

  const fullDate = formatDateKeyId(key);
  const tomorrowKey = addDaysToDateKey(todayKey, 1);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);

  if (completed) {
    return {
      status: "completed",
      label: fullDate,
      fullDate,
    };
  }

  if (key < todayKey) {
    return {
      status: "overdue",
      label:
        key === yesterdayKey ? "Terlewat · Kemarin" : `Terlewat · ${fullDate}`,
      fullDate,
    };
  }

  if (key === todayKey) {
    return {
      status: "today",
      label: "Hari Ini",
      fullDate,
    };
  }

  if (key === tomorrowKey) {
    return {
      status: "upcoming",
      label: "Besok",
      fullDate,
    };
  }

  return {
    status: "upcoming",
    label: fullDate,
    fullDate,
  };
}

export function formatCreatedAtId(isoString: string): string {
  const key = extractDateKey(isoString);
  if (!key) return "";
  return formatDateKeyId(key);
}

