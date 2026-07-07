"use client";

import { useState } from "react";
import { Wrench, X, CheckSquare, Shuffle, Timer, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  bulkApproveAllPending,
  bulkGenerateScores,
} from "@/lib/firebase/firestore";
import { loginUser } from "@/lib/firebase/auth";
import { useAuth } from "@/hooks/useAuth";
import { updateDoc, doc, getDocs, collection, query, where, writeBatch, serverTimestamp, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/firebaseConfig";
import toast from "react-hot-toast";

interface AdminSimulatorFABProps {
  onRefresh: () => void;
}

export default function AdminSimulatorFAB({ onRefresh }: AdminSimulatorFABProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const { firebaseUser } = useAuth();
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

  async function autoApproveAll() {
    await bulkApproveAllPending();
  }

  async function bulkScores() {
    await bulkGenerateScores(firebaseUser?.uid ?? "admin");
  }

  async function triggerExpiry() {
    // Set all accepted applications' payments to "expired" (simulates 7-day countdown)
    const q = query(collection(db, "payments"), where("status", "==", "pending"));
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 8); // 8 days ago = expired
    snap.docs.forEach((d) => {
      batch.update(d.ref, {
        status: "expired",
        dueDate: Timestamp.fromDate(pastDate),
      });
    });
    await batch.commit();
  }

  async function jumpToStudent() {
    const email = process.env.NEXT_PUBLIC_DEMO_STUDENT_EMAIL ?? "student@ppdb-demo.com";
    const password = process.env.NEXT_PUBLIC_DEMO_STUDENT_PASSWORD ?? "Student@Demo2024";
    try {
      await loginUser(email, password);
      router.push("/student/dashboard");
    } catch {
      alert("Student demo account not found.");
    }
  }

  const actions = [
    {
      key: "approve",
      label: "Auto-Approve All Pending",
      sublabel: "Pending → Verified (bulk)",
      icon: <CheckSquare size={14} />,
      color: "#166534",
      bg: "#F0FDF4",
      onClick: () => run("approve", autoApproveAll),
    },
    {
      key: "scores",
      label: "Bulk Generate Scores",
      sublabel: "Random Grade A/B Distribution",
      icon: <Shuffle size={14} />,
      color: "var(--color-primary)",
      bg: "var(--color-primary-light)",
      onClick: () => run("scores", bulkScores),
    },
    {
      key: "expire",
      label: "Trigger 7-Day Expiration",
      sublabel: "Mark payments as expired",
      icon: <Timer size={14} />,
      color: "#991B1B",
      bg: "#FEF2F2",
      onClick: () => run("expire", triggerExpiry),
    },
    {
      key: "student",
      label: "Jump to Student View",
      sublabel: "Switch to student dashboard",
      icon: <Zap size={14} />,
      color: "#6B21A8",
      bg: "#FAF5FF",
      onClick: () => run("student", jumpToStudent),
    },
  ];

  return (
    <>
      {open && (
        <div className="glass-modal-backdrop" onClick={() => setOpen(false)}>
          <div className="glass-modal animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <Wrench size={12} /> Developer Simulator
                </p>
                <p className="text-xs text-gray-400">Admin View · Bulk Actions</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X size={14} style={{ color: "var(--color-gray-500)" }} />
              </button>
            </div>

            <div className="space-y-2">
              {actions.map((action) => (
                <button
                  key={action.key}
                  onClick={action.onClick}
                  disabled={loading === action.key}
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-all hover:opacity-90 active:scale-98"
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

      <button
        className={`fab ${open ? "open" : ""}`}
        onClick={() => setOpen(!open)}
        aria-label="Admin Developer Simulator"
      >
        <Wrench size={20} />
      </button>
    </>
  );
}
