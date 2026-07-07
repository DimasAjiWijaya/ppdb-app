"use client";

import { CalendarDays, MapPin } from "lucide-react";
import { Application } from "@/lib/types";
import { Timestamp } from "firebase/firestore";

interface ExamScheduleCardProps {
  application: Application | null;
}

function formatTimestamp(ts: Timestamp | null): string {
  if (!ts) return "Belum ditetapkan";
  const d = ts.toDate();
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const WAVE_EXAM_VENUES = {
  1: "Hall A, Vocational Main Campus",
  2: "Aula Utama, Gedung B",
};

export default function ExamScheduleCard({ application }: ExamScheduleCardProps) {
  const wave = application?.wave ?? 1;
  const examDate = application?.examDate ?? null;
  const venue = WAVE_EXAM_VENUES[wave];

  return (
    <div className="card p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}
        >
          <CalendarDays size={18} />
        </div>
        <p className="text-label text-gray-400">EXAM SCHEDULE</p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-600">Wave {wave} Exam Date</p>
        <p className="text-base font-bold" style={{ color: "var(--color-primary)" }}>
          {formatTimestamp(examDate)}
        </p>

        <div className="flex items-start gap-2 mt-2">
          <MapPin size={14} className="flex-shrink-0 mt-0.5" style={{ color: "var(--color-gray-400)" }} />
          <p className="text-sm text-gray-500">
            Venue: {venue}
          </p>
        </div>
      </div>

      {application?.examScore !== null && application?.examScore !== undefined && (
        <div className="mt-auto pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Nilai Tes:{" "}
            <span className="font-bold text-gray-700">{application.examScore}</span>
          </p>
        </div>
      )}
    </div>
  );
}
