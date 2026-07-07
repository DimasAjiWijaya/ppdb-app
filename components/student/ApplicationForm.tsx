"use client";

import { useState } from "react";
import { Application, AcademicHistory, Documents, Major } from "@/lib/types";
import {
  updateApplicationPersonalInfo,
  updateApplicationAcademicHistory,
  updateApplicationDocuments,
  submitApplication,
  createApplication,
} from "@/lib/firebase/firestore";

const MAJORS: Major[] = [
  "Software Engineering",
  "Hospitality",
  "Graphic Design",
  "Mechatronics",
];

interface ApplicationFormProps {
  application: Application | null;
  userId: string;
  onRefresh: () => void;
}

type Tab = "personal" | "academic" | "documents";

export default function ApplicationForm({
  application,
  userId,
  onRefresh,
}: ApplicationFormProps) {
  const [activeTab, setActiveTab] = useState<Tab>("personal");
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const isLocked = application !== null && application.status !== "draft";

  // Personal Info state
  const [personal, setPersonal] = useState({
    fullName: application?.personalInfo.fullName ?? "",
    birthDate: application?.personalInfo.birthDate ?? "",
    schoolOrigin: application?.personalInfo.schoolOrigin ?? "",
    nisn: application?.personalInfo.nisn ?? "",
    phone: application?.personalInfo.phone ?? "",
  });

  // Academic state
  const [academic, setAcademic] = useState({
    gpa: application?.academicHistory.gpa ?? "",
    schoolType: application?.academicHistory.schoolType ?? "",
    graduationYear: application?.academicHistory.graduationYear ?? "",
  });

  // Documents state
  const [docs, setDocs] = useState({
    kk: application?.documents.kk ?? "",
    ijazah: application?.documents.ijazah ?? "",
    foto: application?.documents.foto ?? "",
    aktaLahir: application?.documents.aktaLahir ?? "",
  });

  // Major
  const [major, setMajor] = useState<Major>(application?.major ?? "Software Engineering");

  async function handleSavePersonal() {
    setSaving(true);
    setMessage("");
    try {
      if (!application) {
        await createApplication(userId, major, {
          fullName: personal.fullName,
          birthDate: personal.birthDate,
          schoolOrigin: personal.schoolOrigin,
          nisn: personal.nisn,
          phone: personal.phone,
        });
        setMessage("Aplikasi berhasil dibuat!");
      } else {
        await updateApplicationPersonalInfo(application.id, personal);
        setMessage("Data personal berhasil disimpan.");
      }
      onRefresh();
    } catch {
      setMessage("Gagal menyimpan. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAcademic() {
    if (!application) return;
    setSaving(true);
    try {
      await updateApplicationAcademicHistory(application.id, academic);
      setMessage("Riwayat akademik berhasil disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDocs() {
    if (!application) return;
    setSaving(true);
    try {
      await updateApplicationDocuments(application.id, docs);
      setMessage("Dokumen berhasil disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit() {
    if (!application) return;
    if (
      !personal.fullName ||
      !docs.kk ||
      !docs.ijazah ||
      !docs.foto ||
      !docs.aktaLahir
    ) {
      setMessage("Harap lengkapi semua data dan dokumen sebelum submit.");
      return;
    }
    setSubmitting(true);
    try {
      await submitApplication(application.id);
      setMessage("Pendaftaran berhasil disubmit! Status: Menunggu Verifikasi.");
      onRefresh();
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "personal", label: "Personal Info" },
    { key: "academic", label: "Academic History" },
    { key: "documents", label: "Uploaded Files" },
  ];

  return (
    <div className="card">
      {/* Tab Header — scrollable on mobile */}
      <div className="border-b border-gray-100">
        <div className="flex px-4 md:px-6 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className="py-4 px-4 text-sm font-semibold border-b-2 transition-colors mr-2"
              style={{
                borderColor: activeTab === t.key ? "var(--color-primary)" : "transparent",
                color: activeTab === t.key ? "var(--color-primary)" : "var(--color-gray-500)",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 md:p-6">
        {message && (
          <div
            className="mb-4 p-3 rounded-lg text-sm font-medium"
            style={{
              background: message.includes("Gagal") ? "#FEF2F2" : "#F0FDF4",
              color: message.includes("Gagal") ? "#991B1B" : "#166534",
            }}
          >
            {message}
          </div>
        )}

        {activeTab === "personal" && (
          <>
            {!application && (
              <div className="mb-4">
                <label className="text-label text-gray-500 block mb-1.5">Pilih Jurusan</label>
                <select
                  value={major}
                  onChange={(e) => setMajor(e.target.value as Major)}
                  className="input-field"
                  disabled={isLocked}
                >
                  {MAJORS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={personal.fullName}
                  onChange={(e) => setPersonal({ ...personal, fullName: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                  placeholder="Nama lengkap sesuai ijazah"
                />
              </div>
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Email Address</label>
                <input
                  type="text"
                  value={application?.userId ?? ""}
                  disabled
                  className="input-field"
                  placeholder="Dari akun Firebase"
                />
              </div>
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Birth Date</label>
                <input
                  type="date"
                  value={personal.birthDate}
                  onChange={(e) => setPersonal({ ...personal, birthDate: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-label text-gray-500 block mb-1.5">School Origin</label>
                <input
                  type="text"
                  value={personal.schoolOrigin}
                  onChange={(e) => setPersonal({ ...personal, schoolOrigin: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                  placeholder="Nama SMP asal"
                />
              </div>
              <div>
                <label className="text-label text-gray-500 block mb-1.5">NISN Number</label>
                <input
                  type="text"
                  value={personal.nisn}
                  onChange={(e) => setPersonal({ ...personal, nisn: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                  placeholder="10 digit NISN"
                />
              </div>
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={personal.phone}
                  onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                  placeholder="+62 8xx-xxxx-xxxx"
                />
              </div>
            </div>

            {isLocked && (
              <div
                className="mt-4 p-3 rounded-lg text-sm flex items-start gap-2"
                style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}
              >
                <span className="mt-0.5">ℹ️</span>
                <span>
                  If you need to change your personal information, please contact the{" "}
                  <strong>Admission Support</strong> as documents are already under review.
                </span>
              </div>
            )}

            {!isLocked && (
              <button onClick={handleSavePersonal} disabled={saving} className="btn btn-primary mt-5">
                {saving ? "Menyimpan..." : application ? "Simpan Personal Info" : "Buat Aplikasi"}
              </button>
            )}
          </>
        )}

        {activeTab === "academic" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Nilai Rata-rata (GPA)</label>
                <input
                  type="text"
                  value={academic.gpa}
                  onChange={(e) => setAcademic({ ...academic, gpa: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                  placeholder="Contoh: 87.5"
                />
              </div>
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Jenis Sekolah</label>
                <select
                  value={academic.schoolType}
                  onChange={(e) => setAcademic({ ...academic, schoolType: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                >
                  <option value="">Pilih jenis sekolah</option>
                  <option value="SMP Negeri">SMP Negeri</option>
                  <option value="SMP Swasta">SMP Swasta</option>
                  <option value="MTs Negeri">MTs Negeri</option>
                  <option value="MTs Swasta">MTs Swasta</option>
                </select>
              </div>
              <div>
                <label className="text-label text-gray-500 block mb-1.5">Tahun Lulus</label>
                <input
                  type="text"
                  value={academic.graduationYear}
                  onChange={(e) => setAcademic({ ...academic, graduationYear: e.target.value })}
                  disabled={isLocked}
                  className="input-field"
                  placeholder="Contoh: 2024"
                />
              </div>
            </div>
            {!isLocked && application && (
              <button onClick={handleSaveAcademic} disabled={saving} className="btn btn-primary mt-5">
                {saving ? "Menyimpan..." : "Simpan Academic History"}
              </button>
            )}
          </>
        )}

        {activeTab === "documents" && (
          <>
            <p className="text-sm text-gray-500 mb-4 leading-relaxed">
              Masukkan URL dokumen Anda. Untuk demo, paste URL Google Drive atau link langsung ke file.
            </p>
            <div className="space-y-4">
              {[
                { key: "kk", label: "Kartu Keluarga (KK)", placeholder: "https://drive.google.com/..." },
                { key: "ijazah", label: "Ijazah / SKHUN", placeholder: "https://drive.google.com/..." },
                { key: "foto", label: "Foto 3×4 (JPG/PNG)", placeholder: "https://example.com/foto.jpg" },
                { key: "aktaLahir", label: "Akta Kelahiran", placeholder: "https://drive.google.com/..." },
              ].map((field) => (
                <div key={field.key}>
                  <label className="text-label text-gray-500 block mb-1.5">{field.label}</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={docs[field.key as keyof typeof docs]}
                      onChange={(e) => setDocs({ ...docs, [field.key]: e.target.value })}
                      disabled={isLocked}
                      className="input-field flex-1"
                      placeholder={field.placeholder}
                    />
                    {docs[field.key as keyof typeof docs] && (
                      <a
                        href={docs[field.key as keyof typeof docs]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost text-xs px-3 flex-shrink-0"
                      >
                        Lihat
                      </a>
                    )}
                  </div>
                  {docs[field.key as keyof typeof docs] && (
                    <p className="text-xs text-green-600 mt-1">✓ URL dokumen tersimpan</p>
                  )}
                </div>
              ))}
            </div>

            {!isLocked && application && (
              <div className="flex gap-3 mt-5">
                <button onClick={handleSaveDocs} disabled={saving} className="btn btn-outline">
                  {saving ? "Menyimpan..." : "Simpan Dokumen"}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn btn-primary"
                >
                  {submitting ? "Mengirim..." : "Finalize & Submit"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
