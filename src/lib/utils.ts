export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number, currency = "$") {
  const n = Number(amount || 0);
  return `${currency}${n.toLocaleString("en-US")}`;
}

export function formatDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function displayDateLong(d = new Date()) {
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function statusLabel(status: string) {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).replace("Checked In", "Checked In");
}

export function roomStatusTone(status: string) {
  switch (status) {
    case "AVAILABLE":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "BOOKED":
      return "bg-rose-50 text-rose-600 border-rose-200";
    case "MAINTENANCE":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export function reservationStatusTone(status: string) {
  switch (status) {
    case "CHECKED_IN":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "CHECKED_OUT":
      return "bg-slate-100 text-slate-600 border-slate-200";
    case "CONFIRMED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "CANCELLED":
      return "bg-rose-50 text-rose-600 border-rose-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export function guestStatusTone(status: string) {
  switch (status) {
    case "CHECKED_IN":
      return "text-emerald-600";
    case "CHECKED_OUT":
      return "text-slate-500";
    default:
      return "text-slate-600";
  }
}

export function guestTypeTone(type: string) {
  switch (type) {
    case "VIP":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Corporate":
      return "bg-blue-50 text-blue-700 border-blue-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export function nightsBetween(checkIn: string, checkOut: string) {
  const a = new Date(checkIn + "T00:00:00");
  const b = new Date(checkOut + "T00:00:00");
  const diff = Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}
