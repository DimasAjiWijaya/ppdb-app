"use client";

import { useAuth } from "@/hooks/useAuth";
import { useApplication } from "@/hooks/useApplication";
import ExamScheduleCard from "@/components/student/ExamScheduleCard";
import SimulatorFAB from "@/components/student/SimulatorFAB";
import { BookOpen, Clock, MapPin, AlertTriangle } from "lucide-react";

export default function ExamPage() {
  const { ppdbUser } = useAuth();
  const { application, loading, refresh } = useApplication(ppdbUser?.uid);

  const canSeeExam =
    application?.status === "verified" ||
    application?.status === "exam_scheduled" ||
    application?.status === "accepted" ||
    application?.status === "rejected";

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-heading-1">Test / Exam</h1>
        <p className="text-body text-gray-500 mt-1">
          Informasi jadwal dan lokasi tes seleksi masuk.
        </p>
      </div>

      {!application || !canSeeExam ? (
        <div className="card p-8 text-center">
          <AlertTriangle size={36} className="mx-auto mb-3 text-yellow-500" />
          <h3 className="text-heading-3">Belum Ada Jadwal Tes</h3>
          <p className="text-sm text-gray-500 mt-2 max-w-xs mx-auto">
            Jadwal tes akan tersedia setelah dokumen Anda terverifikasi oleh panitia.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ExamScheduleCard application={application} />

            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: "#FFFBEB", color: "#92400E" }}
                >
                  <BookOpen size={18} />
                </div>
                <p className="text-label text-gray-400">PERSIAPAN TES</p>
              </div>
              <ul className="space-y-2 text-sm text-gray-600">
                {[
                  "Hadir 30 menit sebelum tes dimulai",
                  "Bawa kartu tanda pendaftaran (print / screenshot)",
                  "Bawa alat tulis (pensil 2B, penghapus)",
                  "Dilarang membawa alat komunikasi ke ruang tes",
                  "Berpakaian rapi dan sopan",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="w-5 h-5 rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold"
                      style={{ background: "var(--color-primary)" }}
                    >
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {application.examScore !== null && (
            <div className="card p-5">
              <p className="text-label text-gray-400 mb-3">HASIL TES</p>
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-extrabold"
                  style={{ background: "var(--color-primary)" }}
                >
                  {application.examScore}
                </div>
                <div>
                  <p className="text-heading-3">Nilai Tes Seleksi</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {application.status === "accepted"
                      ? "🎉 SELAMAT, ANDA DITERIMA!"
                      : application.status === "rejected"
                      ? "😔 TIDAK LULUS"
                      : "Menunggu pengumuman resmi..."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <SimulatorFAB application={application} onRefresh={refresh} />
    </div>
  );
}
