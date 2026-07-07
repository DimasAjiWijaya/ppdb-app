"use client";

import { useAdmin } from "@/hooks/useAdmin";
import AdminSimulatorFAB from "@/components/admin/AdminSimulatorFAB";
import ApplicationsTable from "@/components/admin/ApplicationsTable";
import RoutingLogicPanel from "@/components/admin/RoutingLogicPanel";
import { bulkGenerateScores } from "@/lib/firebase/firestore";
import { useAuth } from "@/hooks/useAuth";

export default function GradingPage() {
  const { applications, stats, loading, refresh } = useAdmin();
  const { firebaseUser } = useAuth();

  const gradeable = applications.filter((a) => a.status === "verified");

  async function handleBulkScore() {
    await bulkGenerateScores(firebaseUser?.uid ?? "admin");
    refresh();
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-heading-1">Grading</h1>
          <p className="text-body text-gray-500 mt-1">
            Input nilai tes dan lihat distribusi kelas (informasi internal).
          </p>
        </div>
        {gradeable.length > 0 && (
          <button onClick={handleBulkScore} className="btn btn-yellow">
            🎲 Bulk Random Score ({gradeable.length})
          </button>
        )}
      </div>

      <div className="flex gap-5 items-start">
        <div className="flex-1 min-w-0">
          <ApplicationsTable
            applications={applications.filter(
              (a) =>
                a.status === "verified" ||
                a.status === "exam_scheduled" ||
                a.status === "accepted" ||
                a.status === "rejected"
            )}
            onRefresh={refresh}
          />
        </div>
        <div className="w-72 flex-shrink-0">
          <RoutingLogicPanel
            gradeACount={stats.gradeACount}
            gradeBCount={stats.gradeBCount}
            gagalCount={stats.gagalCount}
          />
        </div>
      </div>

      <AdminSimulatorFAB onRefresh={refresh} />
    </div>
  );
}
