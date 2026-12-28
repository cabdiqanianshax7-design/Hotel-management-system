"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Hotel, BedDouble, CalendarDays, Users, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@hotel.com");
  const [password, setPassword] = useState("admin123");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="relative hidden w-[48%] flex-col justify-between overflow-hidden bg-[#080808] px-14 py-12 lg:flex">
        {/* decorative gold glow */}
        <div className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-[#e3b629]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-20 right-10 h-64 w-64 rounded-full bg-[#e3b629]/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#e3b629] text-[#f3c347]">
              <Hotel size={24} />
            </div>
            <div className="leading-tight">
              <div className="text-base font-semibold tracking-wide text-[#f3c347]">Hotel</div>
              <div className="text-base font-semibold tracking-wide text-[#f3c347]">Management</div>
              <div className="text-base font-semibold tracking-wide text-[#f3c347]">System</div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-md flex-col items-center text-center">
          {/* Gold line-art illustration (SVG) */}
          <div className="mb-8 w-full max-w-[340px]">
            <svg viewBox="0 0 420 260" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f3c347" />
                  <stop offset="100%" stopColor="#c77900" />
                </linearGradient>
              </defs>
              {/* building */}
              <rect x="120" y="30" width="180" height="170" rx="2" stroke="url(#g1)" strokeWidth="2" />
              <rect x="185" y="150" width="50" height="50" rx="1" stroke="url(#g1)" strokeWidth="2" />
              <path d="M210 150 L210 200" stroke="url(#g1)" strokeWidth="1.5" />
              <circle cx="222" cy="178" r="2" fill="#f3c347" />
              {/* windows */}
              {[0,1,2].map((r) => [0,1,2].map((c) => (
                <rect key={`${r}-${c}`} x={140 + c*46} y={50 + r*28} width="26" height="18" rx="1" stroke="#e3b629" strokeWidth="1.2" />
              )))}
              {/* roof / top */}
              <path d="M110 30 L210 5 L310 30" stroke="url(#g1)" strokeWidth="2" />
              <path d="M210 5 L210 -5" stroke="#e3b629" strokeWidth="1.5" />
              <circle cx="210" cy="-8" r="3" stroke="#e3b629" strokeWidth="1.2" />
              <text x="210" y="95" textAnchor="middle" fill="#e3b629" fontSize="14" fontFamily="Georgia,serif" letterSpacing="3">HOTEL</text>
              {/* ground */}
              <path d="M60 200 L360 200" stroke="#e3b629" strokeWidth="1.5" />
              {/* palm left */}
              <path d="M95 200 C95 160 90 140 85 120" stroke="#e3b629" strokeWidth="2" />
              <path d="M85 120 C65 115 50 125 40 135" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M85 120 C70 100 75 85 85 75" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M85 120 C100 100 115 100 125 108" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M85 120 C90 105 105 115 115 130" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M85 120 C65 130 55 145 55 155" stroke="#e3b629" strokeWidth="1.5" />
              {/* palm right */}
              <path d="M330 200 C330 165 335 145 340 128" stroke="#e3b629" strokeWidth="2" />
              <path d="M340 128 C360 120 380 130 388 142" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M340 128 C355 108 350 92 340 82" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M340 128 C325 108 310 108 300 116" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M340 128 C335 112 320 122 310 136" stroke="#e3b629" strokeWidth="1.5" />
              <path d="M340 128 C360 138 370 152 368 162" stroke="#e3b629" strokeWidth="1.5" />
              {/* bushes */}
              <path d="M70 200 C75 185 90 180 100 185 C110 175 130 178 135 190 C145 185 155 190 155 200" stroke="#e3b629" strokeWidth="1.2" />
              <path d="M265 200 C270 188 285 182 295 188 C305 178 325 182 330 192 C340 186 350 192 350 200" stroke="#e3b629" strokeWidth="1.2" />
              {/* stars/sparkles */}
              <path d="M45 60 L48 67 L55 67 L49 72 L51 79 L45 74 L39 79 L41 72 L35 67 L42 67 Z" stroke="#e3b629" strokeWidth="1" />
              <path d="M370 55 L372 60 L377 60 L373 63 L374 68 L370 65 L366 68 L367 63 L363 60 L368 60 Z" stroke="#e3b629" strokeWidth="0.8" />
            </svg>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white">
            <span className="text-[#f3c347]">Book</span> <span className="text-white">Manage</span> <span className="text-[#f3c347]">Enjoy</span>
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">
            A simple and elegant way to manage your hotel operations. Handle rooms, reservations, and guests all in one place.
          </p>

          <div className="mt-10 grid w-full max-w-lg grid-cols-3 gap-4">
            {[
              { icon: BedDouble, label: "Manage Rooms" },
              { icon: CalendarDays, label: "Book Reservations" },
              { icon: Users, label: "Manage Guests" },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="rounded-lg border border-[#e3b629]/30 bg-white/5 px-4 py-5 text-center backdrop-blur-sm">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#e3b629]/50 text-[#f3c347]">
                    <Icon size={18} />
                  </div>
                  <p className="text-xs font-medium leading-4 text-slate-200">{f.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative text-xs text-slate-500">
          <span className="text-[#e3b629]">●</span> <span className="ml-2">Secure • Reliable • Easy to use</span>
        </div>
      </div>

      {/* Right panel */}
      <div className="relative flex flex-1 flex-col justify-center bg-[#fbfbf8] px-6 py-12 sm:px-12 lg:px-20">
        {/* gold corner flourish */}
        <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 overflow-hidden">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[18px] border-[#e3b629]/20" />
          <div className="absolute right-6 top-6 h-16 w-16 rounded-full border-[10px] border-[#e3b629]/15" />
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 h-40 w-40 overflow-hidden">
          <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full border-[18px] border-[#e3b629]/10" />
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#e3b629] text-[#e3b629]"><Hotel size={22} /></div>
              <span className="text-lg font-semibold text-[#b8860b]">Hotel Management System</span>
            </div>
          </div>

          <p className="font-display text-sm italic text-slate-500">Welcome to</p>
          <h2 className="mt-1 font-display text-4xl font-bold tracking-tight text-[#1a1a1a]">Welcome Back!</h2>
          <p className="mt-2 text-sm text-slate-500">Sign in to your account</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            {mode === "register" && (
              <div>
                <label className="label">Full Name</label>
                <input
                  className="input"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={mode === "register"}
                />
              </div>
            )}
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  className="input pl-10"
                  placeholder="admin@hotel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input pl-10 pr-10"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === "login" && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#e3b629] focus:ring-[#e3b629]" />
                  <span>Remember Me</span>
                </label>
                <button type="button" className="font-medium text-[#c77900] hover:underline" onClick={() => setError("Demo: use admin@hotel.com / admin123")}>
                  Forgot Password?
                </button>
              </div>
            )}

            {error && (
              <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
            )}

            <button type="submit" disabled={loading} className="btn-gold w-full py-3 text-[15px]">
              {loading ? "Please wait..." : mode === "login" ? "Log In" : "Create Account"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium tracking-wide text-slate-400">OR</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            className="btn-outline w-full py-3"
          >
            {mode === "login" ? "Register New Account" : "Back to Sign In"}
          </button>

          <p className="mt-10 text-center text-xs text-slate-400">
            © 2025 Hotel Management System. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}