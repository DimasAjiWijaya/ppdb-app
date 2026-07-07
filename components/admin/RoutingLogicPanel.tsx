"use client";

import { Star, XCircle, Settings } from "lucide-react";

interface RoutingLogicPanelProps {
  gradeACount: number;
  gradeBCount: number;
  gagalCount: number;
  gradeACapacity?: number;
  gradeBCapacity?: number;
}

export default function RoutingLogicPanel({
  gradeACount,
  gradeBCount,
  gagalCount,
  gradeACapacity = 100,
  gradeBCapacity = 100,
}: RoutingLogicPanelProps) {
  const gradeAPct = Math.min(Math.round((gradeACount / gradeACapacity) * 100), 100);
  const gradeBPct = Math.min(Math.round((gradeBCount / gradeBCapacity) * 100), 100);

  return (
    <div className="card p-5 flex flex-col gap-4 h-full">
      {/* Title */}
      <div className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}
        >
          <Settings size={14} />
        </div>
        <h3 className="text-heading-3">Routing Logic</h3>
      </div>

      {/* Grade A */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--color-primary)" }}
          >
            <Star size={12} color="white" fill="white" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-gray-800">Grade A (Score &gt; 85)</p>
            <p className="text-xs text-gray-400">Allocated to Class A (Excellence)</p>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {gradeACount}/{gradeACapacity}
          </span>
        </div>
        <div className="progress-track ml-8">
          <div
            className="progress-fill progress-fill-blue"
            style={{ width: `${gradeAPct}%` }}
          />
        </div>
      </div>

      {/* Grade B */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--color-yellow)" }}
          >
            <Star size={12} color="white" fill="white" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-gray-800">Grade B (Score 70–84)</p>
            <p className="text-xs text-gray-400">Allocated to Class B (Standard)</p>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {gradeBCount}/{gradeBCapacity}
          </span>
        </div>
        <div className="progress-track ml-8">
          <div
            className="progress-fill progress-fill-yellow"
            style={{ width: `${gradeBPct}%` }}
          />
        </div>
      </div>

      {/* Reject */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "#FEF2F2" }}
          >
            <XCircle size={14} style={{ color: "#EF4444" }} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-gray-800">Reject / Gagal</p>
            <p className="text-xs text-gray-400">Score &lt; 70 or Invalid Docs</p>
          </div>
          <span className="text-xs font-semibold text-red-500">{gagalCount}</span>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-100" />

      {/* Classroom Illustration */}
      <div
        className="rounded-xl overflow-hidden h-28 flex items-center justify-center relative"
        style={{ background: "linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)" }}
      >
        {/* Isometric classroom illustration using CSS */}
        <div className="text-4xl select-none">🏫</div>
        <div className="absolute bottom-2 right-2 text-xs text-blue-400 font-medium">
          8 Kelas Total
        </div>
      </div>

      {/* Action Button */}
      <button
        className="btn btn-outline w-full text-sm"
        style={{ borderColor: "var(--color-gray-200)", color: "var(--color-charcoal)" }}
      >
        Manage Class Quotas
      </button>
    </div>
  );
}
