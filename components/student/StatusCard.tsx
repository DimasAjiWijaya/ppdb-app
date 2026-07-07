"use client";

import { ShieldCheck, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { Application } from "@/lib/types";

interface StatusCardProps {
  application: Application | null;
}

const STATUS_CONFIG = {
  draft: {
    icon: <Clock size={20} />,
    color: "var(--color-gray-500)",
    bg: "var(--color-gray-100)",
    title: "Draft — Lengkapi Data",
    desc: "Silakan lengkapi formulir pendaftaran Anda dan upload dokumen yang diperlukan.",
  },
  pending_verification: {
    icon: <ShieldCheck size={20} />,
    color: "#92400E",
    bg: "#FFFBEB",
    title: "Waiting for Verification",
    desc: "Our admin team is reviewing your uploaded documents. This usually takes 2–3 business days.",
  },
  verified: {
    icon: <CheckCircle size={20} />,
    color: "#166534",
    bg: "#F0FDF4",
    title: "Dokumen Terverifikasi",
    desc: "Dokumen Anda telah diverifikasi. Silakan siapkan diri untuk mengikuti tes seleksi.",
  },
  exam_scheduled: {
    icon: <AlertCircle size={20} />,
    color: "var(--color-primary)",
    bg: "var(--color-primary-light)",
    title: "Jadwal Tes Ditetapkan",
    desc: "Tes seleksi Anda telah dijadwalkan. Hadir tepat waktu di lokasi yang tertera.",
  },
  accepted: {
    icon: <CheckCircle size={20} />,
    color: "#166534",
    bg: "#F0FDF4",
    title: "SELAMAT, ANDA DITERIMA! 🎉",
    desc: "Selamat! Anda diterima di SMK kami. Silakan selesaikan pembayaran untuk mengkonfirmasi tempat Anda.",
  },
  rejected: {
    icon: <XCircle size={20} />,
    color: "#991B1B",
    bg: "#FEF2F2",
    title: "TIDAK LULUS",
    desc: "Maaf, Anda belum berhasil lolos seleksi. Hubungi kami untuk informasi lebih lanjut.",
  },
};

export default function StatusCard({ application }: StatusCardProps) {
  const status = application?.status ?? "draft";
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;

  return (
    <div className="card p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: cfg.bg, color: cfg.color }}
        >
          {cfg.icon}
        </div>
        <p className="text-label text-gray-400">CURRENT STATUS</p>
      </div>

      <div>
        <h3
          className="text-heading-3 mb-1"
          style={{ color: status === "accepted" ? "#166534" : status === "rejected" ? "#991B1B" : "var(--color-charcoal)" }}
        >
          {cfg.title}
        </h3>
        <p className="text-body text-gray-500 text-sm leading-relaxed">{cfg.desc}</p>
      </div>

      {application && (
        <div className="mt-auto pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Reg ID: <span className="font-semibold text-gray-600">{application.registrationId}</span>
            {" · "}
            Gelombang {application.wave}
          </p>
        </div>
      )}
    </div>
  );
}
