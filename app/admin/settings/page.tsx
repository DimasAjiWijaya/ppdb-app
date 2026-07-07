"use client";

import AdminSimulatorFAB from "@/components/admin/AdminSimulatorFAB";
import { Settings } from "lucide-react";
import { useAdmin } from "@/hooks/useAdmin";

export default function SettingsPage() {
  const { refresh } = useAdmin();

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-heading-1">Settings</h1>
        <p className="text-body text-gray-500 mt-1">Konfigurasi sistem PPDB.</p>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="text-heading-3 flex items-center gap-2">
          <Settings size={18} style={{ color: "var(--color-primary)" }} />
          General Settings
        </h3>

        {[
          { label: "Nama Sekolah", value: "SMK Vocational Portal" },
          { label: "Tahun Ajaran", value: `${new Date().getFullYear()}/${new Date().getFullYear() + 1}` },
          { label: "Kapasitas Kelas A per Jurusan", value: "25 siswa" },
          { label: "Kapasitas Kelas B per Jurusan", value: "25 siswa" },
          { label: "Total Kelas", value: "8 kelas (4 jurusan × 2 kelas)" },
        ].map((s) => (
          <div key={s.label} className="flex items-center justify-between py-2 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-700">{s.label}</p>
            <p className="text-sm text-gray-500">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h3 className="text-heading-3 mb-4">Grading Thresholds (Read-Only)</h3>
        <div className="space-y-3">
          {[
            { label: "Grade A (Class A — Excellence)", threshold: "Score > 85", color: "var(--color-primary)" },
            { label: "Grade B (Class B — Standard)", threshold: "Score 70–84", color: "#D97706" },
            { label: "Reject / Gagal", threshold: "Score < 70", color: "#EF4444" },
          ].map((g) => (
            <div key={g.label} className="flex items-center justify-between p-3 rounded-xl"
              style={{ background: "var(--color-gray-50)" }}>
              <span className="text-sm font-medium text-gray-700">{g.label}</span>
              <span className="text-xs font-bold px-3 py-1 rounded-full"
                style={{ background: "white", color: g.color, border: `1.5px solid ${g.color}` }}>
                {g.threshold}
              </span>
            </div>
          ))}
        </div>
      </div>

      <AdminSimulatorFAB onRefresh={refresh} />
    </div>
  );
}
