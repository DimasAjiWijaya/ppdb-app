// ============================================================
// Hidden Shadow Grading System
// This module is the INTERNAL routing logic — never expose
// the raw output (class A/B) to the student-facing UI.
// Student UI should only receive: "accepted" | "rejected"
// ============================================================

import { InternalGrade, ClassAssignment } from "./types";

export interface GradeResult {
  internalGrade: InternalGrade;
  classAssignment: ClassAssignment;
  /** Public-facing status (what student sees) */
  publicStatus: "accepted" | "rejected";
  /** Generic message shown to student — NO class info */
  publicMessage: string;
}

/**
 * Core routing function.
 * Score > 85  → Class A (Lulus_Grade_A)
 * Score 70-84 → Class B (Lulus_Grade_B)
 * Score < 70  → Gagal (rejected)
 */
export function routeByScore(score: number): GradeResult {
  if (score > 85) {
    return {
      internalGrade: "Lulus_Grade_A",
      classAssignment: "A",
      publicStatus: "accepted",
      publicMessage: "SELAMAT, ANDA DITERIMA!",
    };
  } else if (score >= 70) {
    return {
      internalGrade: "Lulus_Grade_B",
      classAssignment: "B",
      publicStatus: "accepted",
      publicMessage: "SELAMAT, ANDA DITERIMA!",
    };
  } else {
    return {
      internalGrade: "Gagal",
      classAssignment: null,
      publicStatus: "rejected",
      publicMessage: "TIDAK LULUS",
    };
  }
}

/**
 * Admin-facing label for the routing logic panel
 */
export function getGradeLabel(grade: InternalGrade): string {
  switch (grade) {
    case "Lulus_Grade_A":
      return "Grade A (Score > 85)";
    case "Lulus_Grade_B":
      return "Grade B (Score 70–84)";
    case "Gagal":
      return "Reject / Gagal";
    default:
      return "Ungraded";
  }
}

/**
 * Generate random exam score with a realistic distribution
 * Used by the Developer Simulator FAB
 */
export function generateRandomScore(distribution: "A" | "B" | "mix" = "mix"): number {
  if (distribution === "A") {
    // Score > 85
    return Math.floor(86 + Math.random() * 14); // 86–99
  } else if (distribution === "B") {
    // Score 70–84
    return Math.floor(70 + Math.random() * 15); // 70–84
  } else {
    // Realistic bell-curve-ish mix: 50% A, 35% B, 15% Gagal
    const rand = Math.random();
    if (rand < 0.5) return Math.floor(86 + Math.random() * 14);
    if (rand < 0.85) return Math.floor(70 + Math.random() * 15);
    return Math.floor(40 + Math.random() * 29); // 40–68 (gagal)
  }
}
