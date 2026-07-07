"use client";

import { TrendingUp, AlertCircle, CheckCircle, DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/wave";

interface MetricCardProps {
  type: "applicants" | "pending" | "verified" | "revenue";
  value: number | string;
  subtitle?: string;
}

const CONFIGS = {
  applicants: {
    icon: <TrendingUp size={20} />,
    iconBg: "#EEF2FF",
    iconColor: "var(--color-primary)",
    badge: "+12%",
    badgeColor: "var(--color-primary)",
    label: "Total Applicants",
  },
  pending: {
    icon: <AlertCircle size={20} />,
    iconBg: "#FFFBEB",
    iconColor: "#F59E0B",
    badge: "Priority",
    badgeColor: "#D97706",
    label: "Pending Verification",
  },
  verified: {
    icon: <CheckCircle size={20} />,
    iconBg: "#F0FDF4",
    iconColor: "#22C55E",
    badge: "92% Match",
    badgeColor: "#16A34A",
    label: "Verified Students",
  },
  revenue: {
    icon: <DollarSign size={20} />,
    iconBg: "#FFF7ED",
    iconColor: "#F97316",
    badge: "Target reached",
    badgeColor: "#EA580C",
    label: "Registration Revenue",
  },
};

export default function MetricCard({ type, value }: MetricCardProps) {
  const cfg = CONFIGS[type];

  const displayValue =
    type === "revenue"
      ? `Rp ${(Number(value) / 1_000_000).toFixed(1)}M`
      : value.toLocaleString("id-ID");

  return (
    <div className="metric-card">
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: cfg.iconBg, color: cfg.iconColor }}
        >
          {cfg.icon}
        </div>
        <span className="text-xs font-bold" style={{ color: cfg.badgeColor }}>
          {cfg.badge}
        </span>
      </div>
      <p className="text-sm text-gray-500">{cfg.label}</p>
      <p
        className="text-2xl font-extrabold mt-1"
        style={{ color: "var(--color-charcoal)" }}
      >
        {displayValue}
      </p>
    </div>
  );
}
