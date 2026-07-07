"use client";

import { useAuth } from "@/hooks/useAuth";
import { useApplication } from "@/hooks/useApplication";
import ApplicationForm from "@/components/student/ApplicationForm";
import SimulatorFAB from "@/components/student/SimulatorFAB";

export default function ApplicationPage() {
  const { ppdbUser } = useAuth();
  const { application, payments, loading, refresh } = useApplication(ppdbUser?.uid);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-heading-1">My Application</h1>
        <p className="text-body text-gray-500 mt-1">
          Lengkapi semua tab di bawah ini, lalu klik "Finalize & Submit" untuk mengirimkan pendaftaran.
        </p>
      </div>

      <ApplicationForm
        application={application}
        userId={ppdbUser?.uid ?? ""}
        onRefresh={refresh}
      />

      <SimulatorFAB application={application} onRefresh={refresh} />
    </div>
  );
}
