"use client";

import { CheckCircle, Lock, Star, FileText, CreditCard, ClipboardCheck, Megaphone } from "lucide-react";
import { ApplicationStatus } from "@/lib/types";

interface StoryStep {
  key: ApplicationStatus | "account";
  label: string;
  icon: React.ReactNode;
  subLabel?: string;
}

const STEPS: StoryStep[] = [
  { key: "account", label: "Account", icon: <CheckCircle size={20} /> },
  { key: "draft", label: "Documents", icon: <FileText size={20} /> },
  { key: "pending_verification", label: "Payment", icon: <CreditCard size={20} /> },
  { key: "verified", label: "Verification", icon: <ClipboardCheck size={20} />, subLabel: "Under Review" },
  { key: "exam_scheduled", label: "Exam", icon: <Star size={20} /> },
  { key: "accepted", label: "Announcement", icon: <Megaphone size={20} /> },
];

const STATUS_ORDER: string[] = [
  "account",
  "draft",
  "pending_verification",
  "verified",
  "exam_scheduled",
  "accepted",
];

function getStepIndex(status: ApplicationStatus | null): number {
  if (!status) return 0;
  // Map application statuses to step indices
  const map: Record<string, number> = {
    draft: 1,
    pending_verification: 2,
    verified: 3,
    exam_scheduled: 4,
    accepted: 5,
    rejected: 5,
  };
  return map[status] ?? 0;
}

interface StoryTrackProps {
  status: ApplicationStatus | null;
}

export default function StoryTrack({ status }: StoryTrackProps) {
  const activeIdx = getStepIndex(status);
  // account is always complete if logged in
  const effectiveActiveIdx = Math.max(activeIdx, 0);

  return (
    <div className="story-track-inner p-4 md:p-6">
      <div className="flex items-start">
        {STEPS.map((step, i) => {
          const stepStatus =
            i === 0
              ? "completed" // account always done
              : i < effectiveActiveIdx
              ? "completed"
              : i === effectiveActiveIdx
              ? "active"
              : "locked";

          return (
            <div key={step.key} className="flex items-start flex-1">
              {/* Bubble + Label */}
              <div className="flex flex-col items-center gap-2 flex-1">
                <div className={`story-bubble-circle ${stepStatus}`}>
                  {stepStatus === "completed" ? (
                    <CheckCircle size={20} color="white" strokeWidth={2.5} />
                  ) : stepStatus === "locked" ? (
                    <Lock size={16} />
                  ) : (
                    step.icon
                  )}
                </div>
                <div className="text-center">
                  <p
                    className="text-xs font-semibold"
                    style={{
                      color:
                        stepStatus === "completed"
                          ? "var(--color-primary)"
                          : stepStatus === "active"
                          ? "var(--color-charcoal)"
                          : "var(--color-gray-400)",
                    }}
                  >
                    {step.label}
                  </p>
                  {stepStatus === "active" && step.subLabel && (
                    <span
                      className="badge mt-1"
                      style={{ background: "#FFF7E0", color: "#92400E", fontSize: "0.6rem" }}
                    >
                      {step.subLabel}
                    </span>
                  )}
                </div>
              </div>

              {/* Connector line */}
              {i < STEPS.length - 1 && (
                <div
                  className={`story-connector mt-6 ${i < effectiveActiveIdx ? "filled" : ""}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
