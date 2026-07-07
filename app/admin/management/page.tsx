"use client";

import ApplicationsTable from "@/components/admin/ApplicationsTable";
import AdminSimulatorFAB from "@/components/admin/AdminSimulatorFAB";
import { useAdmin } from "@/hooks/useAdmin";

export default function ManagementPage() {
  const { applications, loading, refresh } = useAdmin();

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <h1 className="text-heading-1">Management</h1>
        <p className="text-body text-gray-500 mt-1">
          Kelola semua pendaftar — filter berdasarkan jurusan, gelombang, atau status.
        </p>
      </div>

      <ApplicationsTable applications={applications} onRefresh={refresh} />
      <AdminSimulatorFAB onRefresh={refresh} />
    </div>
  );
}
