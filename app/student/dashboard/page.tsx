"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useApplication } from "@/hooks/useApplication";
import confetti from "canvas-confetti";
import StoryTrack from "@/components/student/StoryTrack";
import StatusCard from "@/components/student/StatusCard";
import ExamScheduleCard from "@/components/student/ExamScheduleCard";
import FeeBreakdownCard from "@/components/student/FeeBreakdownCard";
import ApplicationForm from "@/components/student/ApplicationForm";
import SimulatorFAB from "@/components/student/SimulatorFAB";
import { getWaveInfo } from "@/lib/wave";

export default function StudentDashboard() {
  const { ppdbUser } = useAuth();
  const { application, payments, loading, refresh } = useApplication(ppdbUser?.uid);
  const waveInfo = getWaveInfo();
  const [confettiFired, setConfettiFired] = useState(false);

  useEffect(() => {
    if (application?.status === "accepted" && !confettiFired) {
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#2563EB', '#FCD34D', '#10B981']
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#2563EB', '#FCD34D', '#10B981']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
      setConfettiFired(true);
    }
  }, [application?.status, confettiFired]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-display">
            Welcome back, {ppdbUser?.displayName?.split(" ")[0] ?? "Student"}!
          </h1>
          <p className="text-body text-gray-500 mt-1">
            Check your admission progress and final exam schedule.
          </p>
        </div>
        <span
          className="badge px-4 py-1.5 text-xs font-bold"
          style={{
            background: "var(--color-yellow)",
            color: "var(--color-charcoal)",
            borderRadius: "999px",
          }}
        >
          Academic Year {new Date().getFullYear()}/{new Date().getFullYear() + 1}
        </span>
      </div>

      {/* Story Track — horizontal scrollable on mobile */}
      <div className="story-track-scroll card">
        <div className="story-track-inner">
          <StoryTrack status={application?.status ?? null} />
        </div>
      </div>

      {/* 3-Column Cards → 2-col on mobile: Status + Schedule top, Fee full-width below */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        <StatusCard application={application} />
        <ExamScheduleCard application={application} />
        <div className="col-span-2 md:col-span-1">
          <FeeBreakdownCard
            application={application}
            payments={payments}
            onRefresh={refresh}
          />
        </div>
      </div>

      {/* Application Form */}
      <ApplicationForm
        application={application}
        userId={ppdbUser?.uid ?? ""}
        onRefresh={refresh}
      />

      {/* Developer Simulator FAB */}
      <SimulatorFAB application={application} onRefresh={refresh} />
    </div>
  );
}
