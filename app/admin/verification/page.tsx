"use client";

import ApplicationsTable from "@/components/admin/ApplicationsTable";
import AdminSimulatorFAB from "@/components/admin/AdminSimulatorFAB";
import { useAdmin } from "@/hooks/useAdmin";
import { bulkApproveAllPending } from "@/lib/firebase/firestore";

export default function VerificationPage() {
  const { applications, loading, refresh } = useAdmin();
  const pending = applications.filter((a) => a.status === "pending_verification");

  async function handleBulkApprove() {
    await bulkApproveAllPending();
    refresh();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-heading-1">Verification</h1>
          <p className="text-body text-gray-500 mt-1">
            {pending.length} pendaftar menunggu verifikasi dokumen.
          </p>
        </div>
        {pending.length > 0 && (
          <button onClick={handleBulkApprove} className="btn btn-primary">
            Approve All ({pending.length})
          </button>
        )}
      </div>

      <ApplicationsTable
        applications={applications.filter(
          (a) => a.status === "pending_verification" || a.status === "verified"
        )}
        onRefresh={refresh}
      />

      <AdminSimulatorFAB onRefresh={refresh} />
    </div>
  );
}
