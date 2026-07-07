"use client";

import { useState } from "react";
import { Wrench, X, Zap, FastForward, FileCheck, Megaphone } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  updateApplicationStatus,
  verifyApplication,
  announceResult,
} from "@/lib/firebase/firestore";
import { loginUser } from "@/lib/firebase/auth";
import { Application } from "@/lib/types";
import { getWaveInfo } from "@/lib/wave";
import { updateDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/firebaseConfig";
import { serverTimestamp, Timestamp } from "firebase/firestore";
import toast from "react-hot-toast";

interface SimulatorFABProps {
  application: Application | null;
  onRefresh: () => void;
}

export default function SimulatorFAB({ application, onRefresh }: SimulatorFABProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();

  async function run(key: string, fn: () => Promise<void>) {
    setLoading(key);
    try {
      await toast.promise(fn(), {
        loading: 'Memproses...',
        success: 'Berhasil!',
        error: 'Terjadi kesalahan.',
      });
      onRefresh();
    } finally {
      setLoading(null);
    }
  }

  async function forceWave2() {
    if (!application) return;
    // Get wave 2 fee and date
    const now = new Date();
    const wave2Exam = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    await updateDoc(doc(db, "applications", application.id), {
      wave: 2,
      registrationFee: 50000,
      examDate: Timestamp.fromDate(wave2Exam),
      updatedAt: serverTimestamp(),
    });
  }

  async function mockDocApproval() {
    if (!application) return;
    await verifyApplication(application.id);
  }

  async function triggerAcceptance() {
    if (!application) return;
    // Set a high score and announce
    await updateDoc(doc(db, "applications", application.id), {
      examScore: 92,
      internalGrade: "Lulus_Grade_A",
      classAssignment: "A",
      status: "exam_scheduled",
      updatedAt: serverTimestamp(),
    });
    await announceResult(application.id);
  }

  async function jumpToAdmin() {
    const email = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL ?? "admin@ppdb-demo.com";
    const password = process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD ?? "Admin@Demo2024";
    try {
      const { ppdbUser } = await loginUser(email, password);
      if (ppdbUser.role === "admin") router.push("/admin/dashboard");
    } catch {
      alert("Admin demo account not found. Please create it via Firebase Console or register manually.");
    }
  }

  const actions = [
    {
      key: "wave2",
      label: "Force Wave 2 Pricing",
      sublabel: "Rp 30.000 → Rp 50.000",
      icon: <FastForward size={14} />,
      color: "var(--color-primary)",
      bg: "var(--color-primary-light)",
      onClick: () => run("wave2", forceWave2),
      disabled: !application,
    },
    {
      key: "docapprove",
      label: "Mock Document Approval",
      sublabel: "Status → Verified",
      icon: <FileCheck size={14} />,
      color: "#166534",
      bg: "#F0FDF4",
      onClick: () => run("docapprove", mockDocApproval),
      disabled: !application || application.status === "verified",
    },
    {
      key: "accept",
      label: "Trigger Acceptance",
      sublabel: "Score 92 → Diterima!",
      icon: <Megaphone size={14} />,
      color: "#92400E",
      bg: "#FFFBEB",
      onClick: () => run("accept", triggerAcceptance),
      disabled: !application || application.status === "accepted",
    },
    {
      key: "admin",
      label: "Jump to Admin View",
      sublabel: "Switch to admin portal",
      icon: <Zap size={14} />,
      color: "#6B21A8",
      bg: "#FAF5FF",
      onClick: () => run("admin", jumpToAdmin),
      disabled: false,
    },
  ];

  return (
    <>
      {/* Modal */}
      {open && (
        <div className="glass-modal-backdrop" onClick={() => setOpen(false)}>
          <div className="glass-modal animate-slide-up" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <Wrench size={12} /> Developer Simulator
                </p>
                <p className="text-xs text-gray-400">Student View · Quick Actions</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X size={14} style={{ color: "var(--color-gray-500)" }} />
              </button>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              {actions.map((action) => (
                <button
                  key={action.key}
                  onClick={action.onClick}
                  disabled={action.disabled || loading === action.key}
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-all hover:opacity-90 active:scale-98 disabled:opacity-40"
                  style={{ background: action.bg }}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(255,255,255,0.8)", color: action.color }}
                  >
                    {loading === action.key ? (
                      <div className="w-3 h-3 rounded-full border border-current border-t-transparent animate-spin" />
                    ) : (
                      action.icon
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold" style={{ color: action.color }}>
                      {action.label}
                    </p>
                    <p className="text-xs text-gray-400">{action.sublabel}</p>
                  </div>
                </button>
              ))}
            </div>

            <p className="text-center text-xs text-gray-400 mt-3">
              🚧 Simulator Mode — Demo Only
            </p>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        className={`fab ${open ? "open" : ""}`}
        onClick={() => setOpen(!open)}
        aria-label="Developer Simulator"
        title="Developer Simulator"
      >
        <Wrench size={20} />
      </button>
    </>
  );
}
