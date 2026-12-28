"use client";

import { useEffect, useState } from "react";
import { Building2, Save, User, Shield } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";

type Settings = {
  hotelName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({ hotelName: "", tagline: "", address: "", phone: "", email: "", currency: "$" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setMessage(""); setError("");
    try {
      const res = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to save settings"); return; }
      setMessage("Settings saved successfully.");
    } finally { setSaving(false); }
  }

  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="p-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your hotel profile and preferences</p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="card xl:col-span-2">
            <div className="flex items-center gap-3 border-b px-6 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-[#c77900]">
                <Building2 size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Hotel Profile</h2>
                <p className="text-xs text-slate-500">Basic information shown across the system</p>
              </div>
            </div>
            <form onSubmit={onSave} className="px-6 py-5">
              {loading ? (
                <p className="text-sm text-slate-400">Loading settings...</p>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="label">Hotel Name</label>
                    <input className="input" value={settings.hotelName} onChange={(e) => setSettings({ ...settings, hotelName: e.target.value })} required />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Tagline</label>
                    <input className="input" value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Address</label>
                    <input className="input" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input className="input" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input type="email" className="input" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Currency Symbol</label>
                    <input className="input" value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} />
                  </div>
                </div>
              )}

              {message && <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
              {error && <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

              <div className="mt-6 flex justify-end">
                <button type="submit" disabled={saving || loading} className="btn-gold">
                  <Save size={16} /> {saving ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="card">
              <div className="flex items-center gap-3 border-b px-6 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Account</h2>
                  <p className="text-xs text-slate-500">Signed-in administrator</p>
                </div>
              </div>
              <div className="space-y-4 px-6 py-5">
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-gradient font-bold text-[#1a1400]">A</div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Administrator</p>
                    <p className="text-xs text-slate-500">admin@hotel.com</p>
                  </div>
                </div>
                <p className="text-xs leading-5 text-slate-500">
                  This demo uses a single admin account. Use the seeded credentials to sign in: <span className="font-medium text-slate-700">admin@hotel.com / admin123</span>.
                </p>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center gap-3 border-b px-6 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-[#c77900]">
                  <Shield size={20} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">System</h2>
                  <p className="text-xs text-slate-500">Application details</p>
                </div>
              </div>
              <div className="space-y-3 px-6 py-5 text-sm">
                <div className="flex items-center justify-between"><span className="text-slate-500">Version</span><span className="font-medium text-slate-900">1.0.0</span></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">Stack</span><span className="font-medium text-slate-900">Next.js + Prisma</span></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">Database</span><span className="font-medium text-slate-900">SQLite</span></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">Theme</span><span className="font-medium text-[#c77900]">Black & Gold</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}