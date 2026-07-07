"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/firebase/auth";
import { Eye, EyeOff, GraduationCap, User, Mail, Lock } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Password tidak cocok. Silakan periksa kembali.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }
    setLoading(true);
    try {
      await registerUser(form.email, form.password, form.displayName, "student");
      router.push("/student/dashboard");
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setError("Email sudah terdaftar. Silakan masuk.");
      } else {
        setError("Terjadi kesalahan. Pastikan Firebase sudah dikonfigurasi.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6"
      style={{ background: "var(--color-gray-50)" }}>
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3"
            style={{ background: "var(--color-primary)" }}>
            <GraduationCap size={24} color="white" />
          </div>
          <h1 className="text-heading-1">Buat Akun Pendaftar</h1>
          <p className="text-body text-gray-500 mt-1">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold" style={{ color: "var(--color-primary)" }}>
              Masuk di sini
            </Link>
          </p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm font-medium"
              style={{ background: "#FEF2F2", color: "#991B1B" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-label text-gray-500 block mb-1.5">Nama Lengkap</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--color-gray-400)" }} />
                <input
                  type="text"
                  name="displayName"
                  value={form.displayName}
                  onChange={handleChange}
                  required
                  className="input-field pl-9"
                  placeholder="Nama sesuai KTP/Ijazah"
                />
              </div>
            </div>

            <div>
              <label className="text-label text-gray-500 block mb-1.5">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--color-gray-400)" }} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="input-field pl-9"
                  placeholder="nama@email.com"
                />
              </div>
            </div>

            <div>
              <label className="text-label text-gray-500 block mb-1.5">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--color-gray-400)" }} />
                <input
                  type={showPwd ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="input-field pl-9 pr-10"
                  placeholder="Min. 6 karakter"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--color-gray-400)" }}>
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-label text-gray-500 block mb-1.5">Konfirmasi Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--color-gray-400)" }} />
                <input
                  type={showPwd ? "text" : "password"}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  className="input-field pl-9"
                  placeholder="Ulangi password"
                />
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              Dengan mendaftar, Anda menyetujui syarat dan ketentuan pendaftaran PPDB.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full mt-1"
              style={{ padding: "0.75rem" }}
            >
              {loading ? "Membuat akun..." : "Daftar Sekarang"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
