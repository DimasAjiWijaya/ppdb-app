"use client";

import MetricCard from "@/components/admin/MetricCard";
import ApplicationsTable from "@/components/admin/ApplicationsTable";
import RoutingLogicPanel from "@/components/admin/RoutingLogicPanel";
import AdminSimulatorFAB from "@/components/admin/AdminSimulatorFAB";
import { useAdmin } from "@/hooks/useAdmin";

export default function AdminDashboard() {
  const { applications, stats, loading, refresh } = useAdmin();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Metric Cards — 2x2 on mobile, 4-col on lg */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <MetricCard type="applicants" value={stats.totalApplicants} />
        <MetricCard type="pending" value={stats.pendingVerification} />
        <MetricCard type="verified" value={stats.verifiedStudents} />
        <MetricCard type="revenue" value={stats.totalRevenue} />
      </div>

      {/* Main Layout: Table + Routing Panel — stacks on mobile */}
      <div className="flex flex-col xl:flex-row gap-5 items-start">
        {/* Applications Table */}
        <div className="flex-1 min-w-0">
          <ApplicationsTable
            applications={applications.slice(0, 20)}
            onRefresh={refresh}
          />
        </div>

        {/* Routing Logic Panel */}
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
