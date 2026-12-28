"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, LogOut, Clock, Plus, Search, Pencil, Trash2, X } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";
import { formatDate, reservationStatusTone, statusLabel } from "@/lib/utils";

type Reservation = {
  id: string;
  guestId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED";
  total: number;
  guest: { id: string; fullName: string };
  room: { id: string; roomNumber: string; type: string };
};

type Option = { id: string; label: string; sub?: string };

const emptyForm = { guestId: "", roomId: "", checkIn: "", checkOut: "", status: "PENDING" };

export default function ReservationsPage() {
  const [items, setItems] = useState<Reservation[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Reservation | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [guests, setGuests] = useState<Option[]>([]);
  const [rooms, setRooms] = useState<Option[]>([]);
  const [stats, setStats] = useState({ total: 0, checkedIn: 0, checkedOut: 0, pending: 0 });
  const pageSize = 5;

  async function load(p = page, query = q) {
    setLoading(true);
    try {
      const res = await fetch(`/api/reservations?page=${p}&pageSize=${pageSize}&q=${encodeURIComponent(query)}`, { cache: "no-store" });
      const data = await res.json();
      setItems(data.reservations || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    const [t, ci, co, p] = await Promise.all([
      fetch('/api/reservations?page=1&pageSize=1').then(r=>r.json()),
      fetch('/api/reservations?page=1&pageSize=1&status=CHECKED_IN').then(r=>r.json()),
      fetch('/api/reservations?page=1&pageSize=1&status=CHECKED_OUT').then(r=>r.json()),
      fetch('/api/reservations?page=1&pageSize=1&status=PENDING').then(r=>r.json()),
    ]);
    setStats({ total: t.total || 0, checkedIn: ci.total || 0, checkedOut: co.total || 0, pending: p.total || 0 });
  }

  async function loadOptions() {
    const [gRes, rRes] = await Promise.all([
      fetch('/api/guests?page=1&pageSize=100'),
      fetch('/api/rooms?page=1&pageSize=100'),
    ]);
    const g = await gRes.json();
    const r = await rRes.json();
    setGuests((g.guests || []).map((x: any) => ({ id: x.id, label: x.fullName, sub: x.phone })));
    setRooms((r.rooms || []).map((x: any) => ({ id: x.id, label: `Room ${x.roomNumber}`, sub: `${x.type} - $${x.price}` })));
  }

  useEffect(() => { load(1, q); loadStats(); loadOptions(); }, []); // eslint-disable-line
  useEffect(() => { const t = setTimeout(() => { setPage(1); load(1, q); }, 300); return () => clearTimeout(t); }, [q]); // eslint-disable-line

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function startEdit(r: Reservation) {
    setEditing(r);
    setForm({ guestId: r.guestId, roomId: r.roomId, checkIn: r.checkIn, checkOut: r.checkOut, status: r.status });
    setError("");
  }
  function resetForm() { setEditing(null); setForm(emptyForm); setError(""); }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      const url = editing ? `/api/reservations/${editing.id}` : "/api/reservations";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to save reservation"); return; }
      resetForm();
      await load(editing ? page : 1, q);
      await loadStats();
      await loadOptions();
      if (!editing) setPage(1);
    } finally { setSaving(false); }
  }

  async function onDelete(r: Reservation) {
    if (!confirm(`Delete reservation for ${r.guest.fullName}?`)) return;
    const res = await fetch(`/api/reservations/${r.id}`, { method: "DELETE" });
    if (!res.ok) { const d = await res.json().catch(() => ({})); alert(d.error || "Failed to delete"); return; }
    if (editing?.id === r.id) resetForm();
    await load(page, q); await loadStats(); await loadOptions();
  }

  const showingFrom = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingTo = Math.min(page * pageSize, total);

  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Reservations</h1>
            <p className="mt-1 text-sm text-slate-500">Manage Hotel Bookings and Reservations</p>
          </div>
          <button onClick={() => { resetForm(); document.getElementById('guestId')?.focus(); }} className="btn-gold">
            <Plus size={16} /> New Reservation
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<CalendarDays size={22} />} label="Total Bookings" value={stats.total} tone="gold" />
          <StatCard icon={<CheckCircle2 size={22} />} label="Checked In" value={stats.checkedIn} tone="green" />
          <StatCard icon={<LogOut size={22} />} label="Checked Out" value={stats.checkedOut} tone="blue" />
          <StatCard icon={<Clock size={22} />} label="Pending" value={stats.pending} tone="orange" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="card xl:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Reservations List</h2>
                <p className="text-xs text-slate-500">All bookings and their status</p>
              </div>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reservations..." className="h-9 w-56 rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-[#e3b629] focus:outline-none focus:ring-1 focus:ring-[#e3b629]/30" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50/80">
                  <tr>
                    <th className="th">Guest Name</th>
                    <th className="th">Room No</th>
                    <th className="th">Check In</th>
                    <th className="th">Check Out</th>
                    <th className="th">Status</th>
                    <th className="th">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td className="td text-slate-400" colSpan={6}>Loading reservations...</td></tr>
                  ) : items.length === 0 ? (
                    <tr><td className="td text-slate-400" colSpan={6}>No reservations found.</td></tr>
                  ) : items.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="td font-medium text-slate-900">{r.guest.fullName}</td>
                      <td className="td">{r.room.roomNumber}</td>
                      <td className="td text-slate-500">{formatDate(r.checkIn)}</td>
                      <td className="td text-slate-500">{formatDate(r.checkOut)}</td>
                      <td className="td"><StatusPill label={statusLabel(r.status)} className={reservationStatusTone(r.status)} /></td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <button onClick={() => startEdit(r)} className="rounded-md p-1.5 text-slate-500 hover:bg-amber-50 hover:text-[#c77900]" aria-label="Edit"><Pencil size={15} /></button>
                          <button onClick={() => onDelete(r)} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t px-6 py-4 text-sm text-slate-500">
              <span>Showing {showingFrom} to {showingTo} of {total} entries</span>
              <div className="flex items-center gap-1">
                <button disabled={page <= 1} onClick={() => { const p = page - 1; setPage(p); load(p, q); }} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-40">Previous</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
                  <button key={n} onClick={() => { setPage(n); load(n, q); }} className={`h-8 w-8 rounded-md text-xs font-medium ${n === page ? "bg-gold-gradient text-[#1a1400]" : "border hover:bg-slate-50"}`}>{n}</button>
                ))}
                <button disabled={page >= totalPages} onClick={() => { const p = page + 1; setPage(p); load(p, q); }} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-40">Next</button>
                <button disabled={page >= totalPages} onClick={() => { setPage(totalPages); load(totalPages, q); }} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-40">Last</button>
              </div>
            </div>
          </div>

          <div className="card self-start">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">{editing ? "Edit Reservation" : "New Reservation"}</h2>
                <p className="text-xs text-slate-500">{editing ? "Update booking details" : "Create a new booking"}</p>
              </div>
              {editing && <button onClick={resetForm} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"><X size={16} /></button>}
            </div>
            <form onSubmit={onSubmit} className="space-y-4 px-6 py-5">
              <div>
                <label className="label">Guest Name</label>
                <select id="guestId" className="input" value={form.guestId} onChange={(e) => setForm({ ...form, guestId: e.target.value })} required>
                  <option value="">Select guest</option>
                  {guests.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Room NO</label>
                <select className="input" value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })} required>
                  <option value="">Select room</option>
                  {rooms.map((r) => <option key={r.id} value={r.id}>{r.label} ({r.sub})</option>)}
                </select>
              </div>
              <div>
                <label className="label">Check In Date</label>
                <input type="date" className="input" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} required />
              </div>
              <div>
                <label className="label">Check Out Date</label>
                <input type="date" className="input" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} required />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CHECKED_IN">Checked In</option>
                  <option value="CHECKED_OUT">Checked Out</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              {error && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
              <div className="flex items-center gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-gold flex-1">
                  {saving ? "Saving..." : editing ? "Update Reservation" : "Book Reservation"}
                </button>
                {editing && <button type="button" onClick={resetForm} className="btn-outline">Cancel</button>}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}