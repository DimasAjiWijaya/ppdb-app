"use client";

import { Receipt, Lock } from "lucide-react";
import { Application, Payment } from "@/lib/types";
import { formatCurrency } from "@/lib/wave";
import { markPaymentAsPaid } from "@/lib/firebase/firestore";
import { useState } from "react";

interface FeeBreakdownCardProps {
  application: Application | null;
  payments: Payment[];
  onRefresh: () => void;
}

export default function FeeBreakdownCard({
  application,
  payments,
  onRefresh,
}: FeeBreakdownCardProps) {
  const [paying, setPaying] = useState(false);
  const isUnlocked = application?.status === "accepted";
  const tuitionPayment = payments.find((p) => p.type === "tuition");
  const isPaid = tuitionPayment?.status === "paid";

  async function handlePay() {
    if (!tuitionPayment) return;
    setPaying(true);
    await markPaymentAsPaid(tuitionPayment.id);
    onRefresh();
    setPaying(false);
  }

  return (
    <div className={`card p-5 flex flex-col gap-3 h-full ${!isUnlocked ? "fee-locked" : ""}`}>
      {/* Locked overlay badge */}
      {!isUnlocked && (
        <div className="fee-locked-badge flex items-center gap-1.5">
          <Lock size={10} />
          LOCKED UNTIL VERIFIED
        </div>
      )}

      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "#F0FDF4", color: "#166534" }}
        >
          <Receipt size={18} />
        </div>
        <p className="text-label text-gray-400">FEE BREAKDOWN</p>
      </div>

      {/* Blurred placeholder rows (always render so blur works visually) */}
      <div className="space-y-2 flex-1">
        {isUnlocked && tuitionPayment ? (
          <>
            {tuitionPayment.breakdown.map((item, i) => (
              <div key={i} className="flex justify-between items-center text-sm">
                <span className="text-gray-600">{item.label}</span>
                <span className="font-semibold text-gray-800">{formatCurrency(item.amount)}</span>
              </div>
            ))}
            <div
              className="flex justify-between items-center text-sm font-bold pt-2 mt-1 border-t"
              style={{ borderColor: "var(--color-gray-200)" }}
            >
              <span>Total</span>
              <span style={{ color: "var(--color-primary)" }}>
                {formatCurrency(tuitionPayment.amount)}
              </span>
            </div>

            {!isPaid ? (
              <button
                onClick={handlePay}
                disabled={paying}
                className="btn btn-primary w-full mt-2 text-sm"
              >
                {paying ? "Memproses..." : "Konfirmasi Pembayaran"}
              </button>
            ) : (
              <div className="text-center py-2">
                <span className="badge badge-green">✓ Lunas — Pendaftaran Selesai</span>
              </div>
            )}
          </>
        ) : (
          /* Ghost rows for blur effect */
          <>
            {["Admin fee", "Uang Gedung", "SPP", "Lecture Kit"].map((label, i) => (
              <div key={i} className="flex justify-between items-center text-sm">
                <span className="text-gray-400">{label}</span>
                <span className="text-gray-400">Rp ···</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
