"use client";

import { useAuth } from "@/hooks/useAuth";
import { useApplication } from "@/hooks/useApplication";
import FeeBreakdownCard from "@/components/student/FeeBreakdownCard";
import SimulatorFAB from "@/components/student/SimulatorFAB";
import { CreditCard, CheckCircle } from "lucide-react";
import { formatCurrency } from "@/lib/wave";
import { markPaymentAsPaid } from "@/lib/firebase/firestore";
import { useState } from "react";

export default function PaymentPage() {
  const { ppdbUser } = useAuth();
  const { application, payments, loading, refresh } = useApplication(ppdbUser?.uid);
  const [paying, setPaying] = useState<string | null>(null);

  const regPayment = payments.find((p) => p.type === "registration");

  async function handlePayReg() {
    if (!regPayment) return;
    setPaying(regPayment.id);
    await markPaymentAsPaid(regPayment.id);
    refresh();
    setPaying(null);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-heading-1">Payment</h1>
        <p className="text-body text-gray-500 mt-1">
          Kelola pembayaran biaya pendaftaran dan uang sekolah.
        </p>
      </div>

      {/* Registration Fee */}
      {application && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}
            >
              <CreditCard size={18} />
            </div>
            <p className="text-label text-gray-400">BIAYA PENDAFTARAN</p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                Gelombang {application.wave} — {formatCurrency(application.registrationFee)}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Biaya wajib dibayar saat pendaftaran
              </p>
            </div>

            {regPayment?.status === "paid" ? (
              <span className="badge badge-green flex items-center gap-1">
                <CheckCircle size={12} /> Lunas
              </span>
            ) : (
              <button
                onClick={handlePayReg}
                disabled={paying === regPayment?.id}
                className="btn btn-primary text-sm"
              >
                {paying === regPayment?.id ? "Memproses..." : "Bayar Sekarang"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tuition Fee (only if accepted) */}
      {application && (
        <div>
          <h2 className="text-heading-3 mb-3">Biaya Sekolah (Uang Pangkal)</h2>
          <FeeBreakdownCard
            application={application}
            payments={payments}
            onRefresh={refresh}
          />
        </div>
      )}

      {!application && (
        <div className="card p-8 text-center">
          <CreditCard size={36} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 text-sm">
            Selesaikan pendaftaran terlebih dahulu untuk melihat informasi pembayaran.
          </p>
        </div>
      )}

      <SimulatorFAB application={application} onRefresh={refresh} />
    </div>
  );
}
