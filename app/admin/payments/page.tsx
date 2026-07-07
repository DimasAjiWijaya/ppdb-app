"use client";

import { useAdmin } from "@/hooks/useAdmin";
import AdminSimulatorFAB from "@/components/admin/AdminSimulatorFAB";
import { useEffect, useState } from "react";
import { getDocs, collection, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/firebaseConfig";
import { Payment } from "@/lib/types";
import { formatCurrency } from "@/lib/wave";
import { CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { markPaymentAsPaid } from "@/lib/firebase/firestore";

export default function PaymentsPage() {
  const { refresh: refreshAdmin } = useAdmin();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadPayments() {
    const snap = await getDocs(collection(db, "payments"));
    setPayments(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment)));
    setLoading(false);
  }

  useEffect(() => { loadPayments(); }, []);

  async function handleMarkPaid(id: string) {
    await markPaymentAsPaid(id);
    loadPayments();
  }

  const totalCollected = payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-heading-1">Payments</h1>
        <p className="text-body text-gray-500 mt-1">
          Pantau status pembayaran semua pendaftar.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Terkumpul", value: formatCurrency(totalCollected), color: "#22C55E", icon: <CheckCircle size={18} /> },
          { label: "Pending", value: payments.filter((p) => p.status === "pending").length, color: "#F59E0B", icon: <Clock size={18} /> },
          { label: "Kadaluarsa", value: payments.filter((p) => p.status === "expired").length, color: "#EF4444", icon: <AlertTriangle size={18} /> },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center gap-2 mb-2" style={{ color: s.color }}>
              {s.icon}
              <span className="text-xs font-semibold">{s.label}</span>
            </div>
            <p className="text-xl font-extrabold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-heading-3">Semua Pembayaran</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "var(--color-gray-50)" }}>
                {["Application ID", "Tipe", "Jumlah", "Status", "Due Date", "Action"].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-400 px-5 py-3 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr><td colSpan={6} className="text-center py-10 text-sm text-gray-400">Tidak ada data pembayaran.</td></tr>
              )}
              {payments.map((p) => (
                <tr key={p.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                  <td className="px-5 py-3.5 text-xs font-mono text-gray-600">{p.applicationId.slice(0, 12)}...</td>
                  <td className="px-5 py-3.5 text-sm capitalize">{p.type}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold">{formatCurrency(p.amount)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${p.status === "paid" ? "badge-green" : p.status === "expired" ? "badge-red" : "badge-yellow"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">
                    {p.dueDate ? p.dueDate.toDate().toLocaleDateString("id-ID") : "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    {p.status === "pending" && (
                      <button onClick={() => handleMarkPaid(p.id)} className="btn btn-outline text-xs py-1 px-2.5">
                        Mark Paid
                      </button>
                    )}
                    {p.status !== "pending" && <span className="text-xs text-gray-300">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminSimulatorFAB onRefresh={refreshAdmin} />
    </div>
  );
}
