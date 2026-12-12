export const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-neutral-100 text-neutral-600" },
  DOCUMENTS_RECEIVED: { label: "Documents received", className: "bg-amber-50 text-amber-700" },
  IN_PROGRESS: { label: "In progress", className: "bg-blue-50 text-blue-700" },
  COMPLETED: { label: "Completed", className: "bg-green-50 text-green-700" },
};
function dayNumber(d: Date, useUTC: boolean) {
  return useUTC
    ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000
    : Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}

export function dueInfo(dueDate: string | null, status: string, completedAt?: string | null) {
  if (!dueDate) return null;

  const due = new Date(dueDate);
  const dueDay = dayNumber(due, true);
  const dateText = due.toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short" });

  if (status === "COMPLETED") {
    if (!completedAt) return { label: `Due ${dateText}`, className: "text-neutral-400" };
    const late = dayNumber(new Date(completedAt), false) - dueDay;
    return late > 0
      ? { label: `Completed ${late} day(s) late`, className: "text-red-600" }
      : { label: "Completed on time", className: "text-green-700" };
  }

  const daysLeft = dueDay - dayNumber(new Date(), false);
  if (daysLeft < 0) return { label: `${-daysLeft} day(s) overdue · ${dateText}`, className: "text-red-600 font-semibold" };
  if (daysLeft === 0) return { label: `Due today · ${dateText}`, className: "text-amber-700 font-semibold" };
  if (daysLeft <= 3) return { label: `${daysLeft} day(s) left · ${dateText}`, className: "text-amber-700" };
  return { label: `${daysLeft} days left · ${dateText}`, className: "text-neutral-500" };
}

export const FREQUENCY_LABELS: Record<string, string> = {
  MONTHLY: "Monthly",
  QUARTERLY: "Quarterly",
  YEARLY: "Yearly",
};

export function monthLabel(date: string) {
  return new Date(date).toLocaleDateString("en-IN", { timeZone: "UTC", month: "short", year: "numeric" });
}

export function currentMonth() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
}