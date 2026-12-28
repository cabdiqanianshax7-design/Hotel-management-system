"use client";

import { useEffect, useMemo, useState } from "react";
import { BedDouble, CheckCircle2, CalendarClock, Wrench, Plus, Search, Pencil, Trash2, ImagePlus, X } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";
import { formatCurrency, roomStatusTone, statusLabel } from "@/lib/utils";

type Room = {
  id: string;
  roomNumber: string;
  type: "Standard" | "Deluxe" | "Suite";
  price: number;
  status: "AVAILABLE" | "BOOKED" | "MAINTENANCE";
  image: string;
  description: string;
};

const emptyForm = { roomNumber: "", type: "Standard", price: "", status: "AVAILABLE", image: "", description: "" };

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Room | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [stats, setStats] = useState({ total: 0, available: 0, booked: 0, maintenance: 0 });
  const pageSize = 5;

  async function load(p = page, query = q) {
    setLoading(true);
    try {
      const res = await fetch(`/api/rooms?page=${p}&pageSize=${pageSize}&q=${encodeURIComponent(query)}`, { cache: "no-store" });
      const data = await res.json();
      setRooms(data.rooms || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    // derive from all rooms via a lightweight fetch
    const res = await fetch(`/api/rooms?page=1&pageSize=100`, { cache: "no-store" });
    const data = await res.json();
    const all: Room[] = data.rooms || [];
    // but total count may be >100; use dashboard-like counts by fetching status queries
    const [a,b,m,t] = await Promise.all([
      fetch('/api/rooms?page=1&pageSize=1&status=AVAILABLE').then(r=>r.json()),
      fetch('/api/rooms?page=1&pageSize=1&status=BOOKED').then(r=>r.json()),
      fetch('/api/rooms?page=1&pageSize=1&status=MAINTENANCE').then(r=>r.json()),
      fetch('/api/rooms?page=1&pageSize=1').then(r=>r.json()),
    ]);
    setStats({ total: t.total || 0, available: a.total || 0, booked: b.total || 0, maintenance: m.total || 0 });
  }

  useEffect(() => { load(1, q); loadStats(); }, []); // eslint-disable-line
  useEffect(() => { const t = setTimeout(() => { setPage(1); load(1, q); }, 300); return () => clearTimeout(t); }, [q]); // eslint-disable-line

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function startEdit(room: Room) {
    setEditing(room);
    setForm({ roomNumber: room.roomNumber, type: room.type, price: String(room.price), status: room.status, image: room.image || "", description: room.description || "" });
    setError("");
  }
  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, price: Number(form.price) };
      const url = editing ? `/api/rooms/${editing.id}` : "/api/rooms";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to save room"); return; }
      resetForm();
      await load(editing ? page : 1, q);
      await loadStats();
      if (!editing) setPage(1);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(room: Room) {
    if (!confirm(`Delete room ${room.roomNumber}?`)) return;
    const res = await fetch(`/api/rooms/${room.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed to delete room");
      return;
    }
    if (editing?.id === room.id) resetForm();
    await load(page, q);
    await loadStats();
  }

  const showingFrom = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingTo = Math.min(page * pageSize, total);

  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Manage Rooms</h1>
            <p className="mt-1 text-sm text-slate-500">Add, Edit and Manage Hotel Rooms</p>
          </div>
          <button onClick={() => { resetForm(); document.getElementById('roomNumber')?.focus(); }} className="btn-gold">
            <Plus size={16} /> Add New Room
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<BedDouble size={22} />} label="Total Rooms" value={stats.total} tone="gold" />
          <StatCard icon={<CheckCircle2 size={22} />} label="Available" value={stats.available} tone="green" />
          <StatCard icon={<CalendarClock size={22} />} label="Booked" value={stats.booked} tone="blue" />
          <StatCard icon={<Wrench size={22} />} label="Maintenance" value={stats.maintenance} tone="orange" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Rooms list */}
          <div className="card xl:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Rooms List</h2>
                <p className="text-xs text-slate-500">All rooms in your hotel</p>
              </div>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search rooms..."
                  className="h-9 w-56 rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-[#e3b629] focus:outline-none focus:ring-1 focus:ring-[#e3b629]/30"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50/80">
                  <tr>
                    <th className="th">Image</th>
                    <th className="th">Room No</th>
                    <th className="th">Type</th>
                    <th className="th">Price /</th>
                    <th className="th">Status</th>
                    <th className="th">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td className="td text-slate-400" colSpan={6}>Loading rooms...</td></tr>
                  ) : rooms.length === 0 ? (
                    <tr><td className="td text-slate-400" colSpan={6}>No rooms found.</td></tr>
                  ) : rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50/50">
                      <td className="td">
                        <div className="h-10 w-14 overflow-hidden rounded-md bg-slate-100">
                          {room.image ? (
                            <img src={room.image} alt={`Room ${room.roomNumber}`} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-400"><BedDouble size={16} /></div>
                          )}
                        </div>
                      </td>
                      <td className="td font-medium text-slate-900">{room.roomNumber}</td>
                      <td className="td">{room.type}</td>
                      <td className="td font-medium text-slate-800">{formatCurrency(room.price)}</td>
                      <td className="td"><StatusPill label={statusLabel(room.status === "AVAILABLE" ? "Available" : room.status === "BOOKED" ? "Booked" : "Maintenance")} className={roomStatusTone(room.status)} /></td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <button onClick={() => startEdit(room)} className="rounded-md p-1.5 text-slate-500 hover:bg-amber-50 hover:text-[#c77900]" aria-label="Edit">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => onDelete(room)} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete">
                            <Trash2 size={15} />
                          </button>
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
                {totalPages > 5 && <span className="px-1 text-xs">...</span>}
                <button disabled={page >= totalPages} onClick={() => { const p = page + 1; setPage(p); load(p, q); }} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-40">Next</button>
                <button disabled={page >= totalPages} onClick={() => { setPage(totalPages); load(totalPages, q); }} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-40">Last</button>
              </div>
            </div>
          </div>

          {/* Add / Edit form */}
          <div className="card self-start">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">{editing ? "Edit Room" : "Add New Room"}</h2>
                <p className="text-xs text-slate-500">{editing ? `Updating room ${editing.roomNumber}` : "Create a new room record"}</p>
              </div>
              {editing && (
                <button onClick={resetForm} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={16} /></button>
              )}
            </div>
            <form onSubmit={onSubmit} className="space-y-4 px-6 py-5">
              <div>
                <label className="label">Number</label>
                <input id="roomNumber" className="input" placeholder="e.g. 101" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} required />
              </div>
              <div>
                <label className="label">Room Type</label>
                <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="Standard">Standard</option>
                  <option value="Deluxe">Deluxe</option>
                  <option value="Suite">Suite</option>
                </select>
              </div>
              <div>
                <label className="label">Price per ($)</label>
                <input type="number" min="1" step="0.01" className="input" placeholder="120" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="AVAILABLE">Available</option>
                  <option value="BOOKED">Booked</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="label">Room Image</label>
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-20 items-center justify-center overflow-hidden rounded-md border border-dashed border-slate-300 bg-slate-50">
                    {form.image ? <img src={form.image} alt="Preview" className="h-full w-full object-cover" /> : <ImagePlus size={20} className="text-slate-400" />}
                  </div>
                  <input className="input" placeholder="Image URL (optional)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
                </div>
                <p className="mt-1.5 text-xs text-slate-400">Paste an image URL. Upload storage is not configured in this demo.</p>
              </div>
              {error && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
              <div className="flex items-center gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-gold flex-1">
                  {saving ? "Saving..." : editing ? "Update Room" : "Save Room"}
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