"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/lib/firebase/auth";
import { Eye, EyeOff, GraduationCap, Lock, Mail, Wrench } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { ppdbUser } = await loginUser(email, password);
      if (ppdbUser.role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/student/dashboard");
      }
    } catch (err: any) {
      setError("Email atau password salah. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMockLogin(role: "student" | "admin") {
    const e = role === "admin"
      ? process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL ?? "admin@ppdb-demo.com"
      : process.env.NEXT_PUBLIC_DEMO_STUDENT_EMAIL ?? "student@ppdb-demo.com";
    const p = role === "admin"
      ? process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD ?? "Admin@Demo2024"
      : process.env.NEXT_PUBLIC_DEMO_STUDENT_PASSWORD ?? "Student@Demo2024";
    setEmail(e);
    setPassword(p);
    setError("");
    setLoading(true);
    try {
      const { ppdbUser } = await loginUser(e, p);
      router.push(ppdbUser.role === "admin" ? "/admin/dashboard" : "/student/dashboard");
    } catch {
      setError("Demo account tidak ditemukan. Silakan daftar terlebih dahulu atau setup Firebase.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ background: "var(--color-gray-50)" }}>
      {/* Top/Left Branding Panel */}
      <div
        className="flex flex-col justify-between lg:w-[420px] lg:flex-shrink-0 p-6 lg:p-10"
        style={{ background: "var(--color-primary)" }}
      >
        {/* Mobile: compact header row */}
        <div className="flex items-center gap-2 lg:mb-12">
          <GraduationCap size={24} color="white" />
          <span className="text-white font-bold text-base">PPDB Online</span>
        </div>

        {/* Desktop: full branding copy — hidden on mobile to keep it compact */}
        <div className="hidden lg:block mt-8">
          <h1 className="text-white font-extrabold text-3xl leading-tight mb-4">
            Selamat Datang di<br />Sistem PPDB Digital
          </h1>
          <p className="text-blue-200 text-sm leading-relaxed">
            Platform pendaftaran peserta didik baru SMK yang modern, cepat, dan transparan.
            Pantau status pendaftaran Anda kapan saja dan di mana saja.
          </p>
        </div>

        {/* Mobile: short tagline */}
        <p className="text-blue-200 text-xs mt-2 lg:hidden">
          Platform pendaftaran peserta didik baru SMK — modern &amp; transparan.
        </p>

        {/* Steps — hidden on mobile to save vertical space */}
        <div className="hidden lg:block space-y-4 mt-8">
          {[
            { n: "01", t: "Daftar & Isi Formulir", d: "Lengkapi data diri dan dokumen pendukung" },
            { n: "02", t: "Tunggu Verifikasi", d: "Admin memverifikasi dokumen Anda" },
            { n: "03", t: "Ikuti Tes Seleksi", d: "Hadir di tanggal dan lokasi yang tertera" },
            { n: "04", t: "Lihat Pengumuman", d: "Hasil seleksi diterbitkan secara online" },
          ].map((s) => (
            <div key={s.n} className="flex items-start gap-3">
              <span
                className="text-xs font-bold px-2 py-1 rounded-full flex-shrink-0"
                style={{ background: "rgba(255,255,255,0.15)", color: "white" }}
              >
                {s.n}
              </span>
              <div>
                <p className="text-white text-sm font-semibold">{s.t}</p>
                <p className="text-blue-200 text-xs">{s.d}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-blue-300 text-xs hidden lg:block mt-8">
          © {new Date().getFullYear()} PPDB Online · SMK Vocational Portal
        </p>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-6">
        <div className="w-full max-w-md animate-fade-in">
          <div className="card p-5 md:p-8">
            {/* Header — only show logo inside card on LG where left panel is visible */}
            <div className="flex items-center gap-2 mb-1 hidden">
              <GraduationCap size={22} style={{ color: "var(--color-primary)" }} />
              <span className="font-bold text-base" style={{ color: "var(--color-primary)" }}>
                PPDB Online
              </span>
            </div>
            <h2 className="text-heading-1 mb-1">Masuk ke Akun</h2>
            <p className="text-body text-gray-500 mb-6">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-semibold"
                style={{ color: "var(--color-primary)" }}
              >
                Daftar sekarang
              </Link>
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-lg text-sm font-medium badge-red"
                style={{ background: "#FEF2F2", color: "#991B1B" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Email</label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--color-gray-400)" }}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="input-field pl-9"
                    placeholder="nama@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-label text-gray-500 block mb-1.5">Password</label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--color-gray-400)" }}
                  />
                  <input
                    type={showPwd ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="input-field pl-9 pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--color-gray-400)" }}
                  >
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full mt-2"
                style={{ padding: "0.75rem" }}
              >
                {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>

            {/* Mock Login divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-3 text-xs text-gray-400 flex items-center gap-1">
                  <Wrench size={11} /> Demo / Simulator
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleMockLogin("student")}
                disabled={loading}
                className="btn btn-ghost text-xs"
              >
                🎓 Mock Student
              </button>
              <button
                onClick={() => handleMockLogin("admin")}
                disabled={loading}
                className="btn btn-ghost text-xs"
              >
                🔑 Mock Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
