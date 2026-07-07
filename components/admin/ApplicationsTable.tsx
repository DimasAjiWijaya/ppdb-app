"use client";

import { useState } from "react";
import { Application, ApplicationStatus } from "@/lib/types";
import {
  verifyApplication,
  gradeApplication,
  announceResult,
} from "@/lib/firebase/firestore";
import { useAuth } from "@/hooks/useAuth";

interface ApplicationsTableProps {
  applications: Application[];
  onRefresh: () => void;
  filterMajor?: string;
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const map: Record<ApplicationStatus, { label: string; className: string }> = {
    draft:                { label: "Draft",       className: "badge badge-gray" },
    pending_verification: { label: "Pending",     className: "badge badge-yellow" },
    verified:             { label: "Verified",    className: "badge badge-green" },
    exam_scheduled:       { label: "Exam Set",    className: "badge badge-blue" },
    accepted:             { label: "Accepted",    className: "badge badge-green" },
    rejected:             { label: "Rejected",    className: "badge badge-red" },
  };
  const cfg = map[status] ?? map.draft;
  return <span className={cfg.className}>{cfg.label}</span>;
}

export default function ApplicationsTable({
  applications,
  onRefresh,
  filterMajor,
}: ApplicationsTableProps) {
  const { firebaseUser } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [gradeInputs, setGradeInputs] = useState<Record<string, string>>({});
  const [scoreModal, setScoreModal] = useState<string | null>(null);

  const filtered = applications.filter((a) => {
    const matchStatus = filterStatus === "all" || a.status === filterStatus;
    const matchMajor = !filterMajor || filterMajor === "All Majors" || a.major === filterMajor;
    const matchSearch =
      !searchTerm ||
      a.personalInfo.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.registrationId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchMajor && matchSearch;
  });

  async function handleVerify(appId: string) {
    setActionLoading(appId);
    await verifyApplication(appId);
    onRefresh();
    setActionLoading(null);
  }

  async function handleGrade(appId: string) {
    const score = parseInt(gradeInputs[appId] ?? "0");
    if (isNaN(score) || score < 0 || score > 100) {
      alert("Masukkan nilai antara 0–100.");
      return;
    }
    setActionLoading(appId);
    await gradeApplication(appId, score, firebaseUser?.uid ?? "admin");
    setGradeInputs({ ...gradeInputs, [appId]: "" });
    setScoreModal(null);
    onRefresh();
    setActionLoading(null);
  }

  async function handleAnnounce(appId: string) {
    setActionLoading(appId);
    await announceResult(appId);
    onRefresh();
    setActionLoading(null);
  }

  return (
    <div className="card">
      {/* Table Header */}
      <div className="p-4 md:p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-heading-3">Recent Applications</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field text-sm py-1.5"
            style={{ width: "160px", minHeight: "36px" }}
            placeholder="Cari nama / ID..."
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field text-sm py-1.5"
            style={{ width: "auto", minHeight: "36px" }}
          >
            <option value="all">All Status</option>
            <option value="pending_verification">Pending</option>
            <option value="verified">Verified</option>
            <option value="exam_scheduled">Exam Set</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* === DESKTOP TABLE VIEW === */}
      <div className="admin-table-desktop overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ background: "var(--color-gray-50)" }}>
              {["Reg ID", "Name", "Major", "Wave", "Status", "Score", "Action"].map((h) => (
                <th
                  key={h}
                  className="text-left text-xs font-semibold text-gray-400 px-5 py-3 uppercase tracking-wide"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-sm text-gray-400">
                  Tidak ada data pendaftar.
                </td>
              </tr>
            )}
            {filtered.map((app) => (
              <tr
                key={app.id}
                className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors"
              >
                <td className="px-5 py-3.5 text-sm font-mono text-gray-700">
                  {app.registrationId}
                </td>
                <td className="px-5 py-3.5 text-sm font-semibold text-gray-800">
                  {app.personalInfo.fullName}
                </td>
                <td className="px-5 py-3.5 text-sm text-gray-600">{app.major}</td>
                <td className="px-5 py-3.5">
                  <span className="badge badge-blue">W{app.wave}</span>
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={app.status} />
                </td>
                <td className="px-5 py-3.5 text-sm text-gray-600">
                  {app.examScore !== null ? (
                    <span
                      className="font-bold"
                      style={{
                        color:
                          app.examScore > 85
                            ? "var(--color-primary)"
                            : app.examScore >= 70
                            ? "#D97706"
                            : "#EF4444",
                      }}
                    >
                      {app.examScore}
                    </span>
                  ) : (
                    <span className="text-gray-300">—</span>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1.5">
                    {app.status === "pending_verification" && (
                      <button
                        onClick={() => handleVerify(app.id)}
                        disabled={actionLoading === app.id}
                        className="btn btn-outline text-xs py-1 px-2.5"
                        style={{ fontSize: "0.7rem" }}
                      >
                        {actionLoading === app.id ? "..." : "Verify"}
                      </button>
                    )}

                    {app.status === "verified" && (
                      <div className="flex items-center gap-1">
                        {scoreModal === app.id ? (
                          <>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={gradeInputs[app.id] ?? ""}
                              onChange={(e) =>
                                setGradeInputs({ ...gradeInputs, [app.id]: e.target.value })
                              }
                              className="input-field text-xs py-1 px-2"
                              style={{ width: "60px", minHeight: "32px" }}
                              placeholder="0-100"
                            />
                            <button
                              onClick={() => handleGrade(app.id)}
                              disabled={actionLoading === app.id}
                              className="btn btn-primary text-xs py-1 px-2"
                              style={{ fontSize: "0.7rem", minHeight: "32px" }}
                            >
                              {actionLoading === app.id ? "..." : "Set"}
                            </button>
                            <button
                              onClick={() => setScoreModal(null)}
                              className="btn btn-ghost text-xs py-1 px-2"
                              style={{ fontSize: "0.7rem", minHeight: "32px" }}
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setScoreModal(app.id)}
                            className="btn btn-outline text-xs py-1 px-2.5"
                            style={{ fontSize: "0.7rem" }}
                          >
                            Input Score
                          </button>
                        )}
                      </div>
                    )}

                    {app.status === "exam_scheduled" && (
                      <button
                        onClick={() => handleAnnounce(app.id)}
                        disabled={actionLoading === app.id}
                        className="btn btn-primary text-xs py-1 px-2.5"
                        style={{ fontSize: "0.7rem" }}
                      >
                        {actionLoading === app.id ? "..." : "Announce"}
                      </button>
                    )}

                    {(app.status === "accepted" || app.status === "rejected") && (
                      <span className="text-xs text-gray-400">Final</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* === MOBILE CARD LIST VIEW === */}
      <div className="admin-card-list">
        {filtered.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-6">Tidak ada data pendaftar.</p>
        )}
        {filtered.map((app) => (
          <div key={app.id} className="admin-card-item">
            {/* Left: name + ID */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">
                {app.personalInfo.fullName}
              </p>
              <p className="text-xs text-gray-400 font-mono">{app.registrationId}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <StatusBadge status={app.status} />
                <span className="badge badge-blue" style={{ fontSize: "0.6rem" }}>W{app.wave}</span>
                {app.examScore !== null && (
                  <span
                    className="text-xs font-bold"
                    style={{
                      color:
                        app.examScore > 85
                          ? "var(--color-primary)"
                          : app.examScore >= 70
                          ? "#D97706"
                          : "#EF4444",
                    }}
                  >
                    {app.examScore}pts
                  </span>
                )}
              </div>
            </div>
            {/* Right: action button */}
            <div className="flex-shrink-0">
              {app.status === "pending_verification" && (
                <button
                  onClick={() => handleVerify(app.id)}
                  disabled={actionLoading === app.id}
                  className="btn btn-outline text-xs"
                  style={{ fontSize: "0.7rem", minHeight: "36px" }}
                >
                  {actionLoading === app.id ? "..." : "Verify"}
                </button>
              )}
              {app.status === "verified" && (
                <button
                  onClick={() => setScoreModal(scoreModal === app.id ? null : app.id)}
                  className="btn btn-ghost text-xs"
                  style={{ fontSize: "0.7rem", minHeight: "36px" }}
                >
                  Score
                </button>
              )}
              {app.status === "exam_scheduled" && (
                <button
                  onClick={() => handleAnnounce(app.id)}
                  disabled={actionLoading === app.id}
                  className="btn btn-primary text-xs"
                  style={{ fontSize: "0.7rem", minHeight: "36px" }}
                >
                  {actionLoading === app.id ? "..." : "Announce"}
                </button>
              )}
              {(app.status === "accepted" || app.status === "rejected") && (
                <span className="text-xs text-gray-400">Final</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
