"use client";

import { useAdmin } from "@/hooks/useAdmin";
import AdminSimulatorFAB from "@/components/admin/AdminSimulatorFAB";
import { formatCurrency } from "@/lib/wave";
import { BarChart2, TrendingUp, Award, AlertTriangle } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

export default function AnalyticsPage() {
  const { applications, stats, loading, refresh } = useAdmin();

  const majorDistribution = ["Software Engineering", "Hospitality", "Graphic Design", "Mechatronics"].map((major) => {
    const count = applications.filter((a) => a.major === major).length;
    const pct = applications.length > 0 ? Math.round((count / applications.length) * 100) : 0;
    return { major, count, pct };
  });

  const waveDistribution = [1, 2].map((wave) => {
    const count = applications.filter((a) => a.wave === wave).length;
    const pct = applications.length > 0 ? Math.round((count / applications.length) * 100) : 0;
    return { wave, count, pct };
  });

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-heading-1">Analytics</h1>
        <p className="text-body text-gray-500 mt-1">
          Ringkasan statistik pendaftaran dan distribusi calon siswa.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Pendaftar", value: stats.totalApplicants, icon: <TrendingUp size={18} />, color: "var(--color-primary)" },
          { label: "Grade A (Kelas A)", value: stats.gradeACount, icon: <Award size={18} />, color: "#22C55E" },
          { label: "Grade B (Kelas B)", value: stats.gradeBCount, icon: <Award size={18} />, color: "#F59E0B" },
          { label: "Tidak Lulus", value: stats.gagalCount, icon: <AlertTriangle size={18} />, color: "#EF4444" },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center gap-2 mb-2" style={{ color: s.color }}>
              {s.icon}
              <span className="text-xs font-semibold" style={{ color: s.color }}>{s.label}</span>
            </div>
            <p className="text-2xl font-extrabold" style={{ color: "var(--color-charcoal)" }}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Major Distribution Chart */}
        <div className="card p-5">
          <h3 className="text-heading-3 mb-6">Distribusi Jurusan</h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={majorDistribution} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="major" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <RechartsTooltip
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Wave Distribution Chart */}
        <div className="card p-5">
          <h3 className="text-heading-3 mb-6">Pendaftar per Gelombang</h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={waveDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="wave"
                >
                  {waveDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.wave === 1 ? "var(--color-primary)" : "#F59E0B"} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value, name) => [`${value} pendaftar`, `Gelombang ${name}`]}
                />
                <Legend iconType="circle" formatter={(value) => <span className="text-sm font-medium text-gray-700">Gel. {value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Revenue */}
      <div className="card p-5">
        <h3 className="text-heading-3 mb-2">Total Revenue Pendaftaran</h3>
        <p className="text-3xl font-extrabold" style={{ color: "var(--color-primary)" }}>
          {formatCurrency(stats.totalRevenue)}
        </p>
        <p className="text-sm text-gray-400 mt-1">
          Dari {stats.totalApplicants} pendaftar yang sudah membayar
        </p>
      </div>

      <AdminSimulatorFAB onRefresh={refresh} />
    </div>
  );
}
