import { format } from "date-fns";
import { ru } from "date-fns/locale";

// Format a date string for datetime-local input (local, no timezone suffix)
export const formatDateForInput = (s: string | undefined) => {
  if (!s) return "";
  const d = new Date(s);
  if (isNaN(d.getTime())) return "";
  return format(d, "yyyy-MM-dd'T'HH:mm");
};

export function formatDateTime(date: string | Date): string {
  if (!date) return "";
  try {
    return format(new Date(date), "dd.MM.yyyy, HH:mm", { locale: ru });
  } catch {
    return String(date);
  }
}

export const formatDate = (date: Date | null) => {
  if (!date) return null;

  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const min = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");

  return `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss}`;
};
