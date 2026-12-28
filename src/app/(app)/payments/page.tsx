"use client";

import { useEffect, useState } from "react";
import { CreditCard, DollarSign, CheckCircle2, Clock, Plus, Search, Trash2 } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";
import { formatCurrency, formatDate } from "@/lib/utils";

type Payment = {
  id: string;
  reservationId: string;
  amount: number;
  method: string;
  status: string;
  reference: string;
  paidAt: string;
  reservation: { guest: { fullName: string }; room: { roomNumber: string }; checkIn: string; checkOut: string };
};

type ReservationOption = { id: string; label: string; total: number; hasPayment: boolean };

const emptyForm = { reservationId: "", amount: "", method: "Cash", status: "PAID", reference: "" };

export default function PaymentsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [reservations, setReservations] = useState<ReservationOption[]>([]);
  const [stats, setStats] = useState({ count: 0, paid: 0, pending: 0 });
  const pageSize = 8;

  async function load(p = page, query = q) {
    setLoading(true);
    try {
      const res = await fetch(`/api/payments?page=${p}&pageSize=${pageSize}&q=${encodeURIComponent(query)}`, { cache: "no-store" });
      const data = await res.json();
      setItems(data.payments || []);
      setTotal(data.total || 0);
    } finally { setLoading(false); }
  }

  async function loadMeta() {
    const [allRes, resRes] = await Promise.all([
      fetch('/api/payments?page=1&pageSize=100'),
      fetch('/api/reservations?page=1&pageSize=100'),
    ]);
    const all = await allRes.json();
    const resv = await resRes.json();
    const list: Payment[] = all.payments || [];
    const paid = list.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amount, 0);
    const pending = list.filter((p) => p.status === "PENDING").reduce((s, p) => s + p.amount, 0);
    setStats({ count: all.total || list.length, paid, pending });
    const options = (resv.reservations || []).map((r: any) => ({
      id: r.id,
      label: `${r.guest.fullName} — Room ${r.room.roomNumber} (${r.checkIn} → ${r.checkOut})`,
      total: r.total,
      hasPayment: !!r.payment,
    }));
    setReservations(options);
  }

  useEffect(() => { load(1, q); loadMeta(); }, []); // eslint-disable-line
  useEffect(() => { const t = setTimeout(() => { setPage(1); load(1, q); }, 300); return () => clearTimeout(t); }, [q]); // eslint-disable-line

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function onReservationChange(id: string) {
    const r = reservations.find((x) => x.id === id);
    setForm((f) => ({ ...f, reservationId: id, amount: r ? String(r.total) : f.amount }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      const res = await fetch('/api/payments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, amount: Number(form.amount) }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to record payment'); return; }
      setForm(emptyForm);
      await load(1, q); setPage(1); await loadMeta();
    } finally { setSaving(false); }
  }

  async function onDelete(p: Payment) {
    if (!confirm('Delete this payment record?')) return;
    const res = await fetch(`/api/payments/${p.id}`, { method: 'DELETE' });
    if (!res.ok) { const d = await res.json().catch(()=>({})); alert(d.error || 'Failed to delete'); return; }
    await load(page, q); await loadMeta();
  }

  const showingFrom = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingTo = Math.min(page * pageSize, total);

  const statusTone = (s: string) => s === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : s === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="p-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Payments</h1>
          <p className="mt-1 text-sm text-slate-500">Track and record reservation payments</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<CreditCard size={22} />} label="Total Payments" value={stats.count} tone="gold" />
          <StatCard icon={<CheckCircle2 size={22} />} label="Paid Amount" value={formatCurrency(stats.paid)} tone="green" />
          <StatCard icon={<Clock size={22} />} label="Pending Amount" value={formatCurrency(stats.pending)} tone="orange" />
          <StatCard icon={<DollarSign size={22} />} label="Net Collected" value={formatCurrency(stats.paid)} tone="blue" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="card xl:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Payment Records</h2>
                <p className="text-xs text-slate-500">All recorded payments</p>
              </div>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search payments..." className="h-9 w-56 rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-[#e3b629] focus:outline-none focus:ring-1 focus:ring-[#e3b629]/30" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50/80">
                  <tr>
                    <th className="th">Guest</th>
                    <th className="th">Room</th>
                    <th className="th">Amount</th>
                    <th className="th">Method</th>
                    <th className="th">Status</th>
                    <th className="th">Date</th>
                    <th className="th"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td className="td text-slate-400" colSpan={7}>Loading payments...</td></tr>
                  ) : items.length === 0 ? (
                    <tr><td className="td text-slate-400" colSpan={7}>No payments found.</td></tr>
                  ) : items.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="td font-medium text-slate-900">{p.reservation.guest.fullName}</td>
                      <td className="td">{p.reservation.room.roomNumber}</td>
                      <td className="td font-semibold text-slate-900">{formatCurrency(p.amount)}</td>
                      <td className="td text-slate-600">{p.method}</td>
                      <td className="td"><StatusPill label={p.status} className={statusTone(p.status)} /></td>
                      <td className="td text-slate-500">{new Date(p.paidAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td className="td">
                        <button onClick={() => onDelete(p)} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={15} /></button>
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
                <span className="px-2 text-xs">Page {page} of {totalPages}</span>
                <button disabled={page >= totalPages} onClick={() => { const p = page + 1; setPage(p); load(p, q); }} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-40">Next</button>
              </div>
            </div>
          </div>

          <div className="card self-start">
            <div className="border-b px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Record Payment</h2>
              <p className="text-xs text-slate-500">Add a payment for a reservation</p>
            </div>
            <form onSubmit={onSubmit} className="space-y-4 px-6 py-5">
              <div>
                <label className="label">Reservation</label>
                <select className="input" value={form.reservationId} onChange={(e) => onReservationChange(e.target.value)} required>
                  <option value="">Select reservation</option>
                  {reservations.filter(r => !r.hasPayment).map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-slate-400">Only reservations without a payment are listed.</p>
              </div>
              <div>
                <label className="label">Amount ($)</label>
                <input type="number" min="1" step="0.01" className="input" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div>
                <label className="label">Method</label>
                <select className="input" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                  <option>Cash</option>
                  <option>Card</option>
                  <option>Bank Transfer</option>
                  <option>Mobile Money</option>
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="PAID">Paid</option>
                  <option value="PENDING">Pending</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
              <div>
                <label className="label">Reference (optional)</label>
                <input className="input" placeholder="e.g. PAY-0012" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
              </div>
              {error && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
              <button type="submit" disabled={saving} className="btn-gold w-full">{saving ? 'Saving...' : 'Record Payment'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}