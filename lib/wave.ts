// ============================================================
// Wave Detection Logic
// Wave 1: Day 1-15  → Rp 30.000, exam on 16th
// Wave 2: Day 16-30 → Rp 50.000, exam on last day+1
// ============================================================

import { WaveInfo } from "./types";

export function getWaveInfo(referenceDate?: Date): WaveInfo {
  const now = referenceDate ?? new Date();
  const day = now.getDate();
  const month = now.getMonth(); // 0-indexed
  const year = now.getFullYear();

  if (day <= 15) {
    // Wave 1 — exam on the 16th of the same month
    const examDate = new Date(year, month, 16);
    return {
      wave: 1,
      fee: 30000,
      examDate,
      label: "Wave 1 Active",
    };
  } else {
    // Wave 2 — exam on the 1st of the next month
    const examDate = new Date(year, month + 1, 1);
    return {
      wave: 2,
      fee: 50000,
      examDate,
      label: "Wave 2 Active",
    };
  }
}

export function formatWaveFee(fee: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(fee);
}

export function formatExamDate(date: Date): string {
  return date.toLocaleDateString("en-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}
