"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  BarChart2,
  CreditCard,
  Star,
  Settings,
  GraduationCap,
  Search,
  Bell,
  HelpCircle,
  LogOut,
  Download,
} from "lucide-react";
import { signOut } from "@/lib/firebase/auth";
import { getWaveInfo } from "@/lib/wave";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/verification", label: "Verification", icon: ShieldCheck },
  { href: "/admin/management", label: "Management", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/grading", label: "Grading", icon: Star },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { ppdbUser, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const waveInfo = getWaveInfo();

  useEffect(() => {
    if (loading) return;
    if (!ppdbUser) {
      router.replace("/login");
    } else if (ppdbUser.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [ppdbUser, loading, router]);

  if (loading || !ppdbUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="p-5 border-b border-gray-100">
          <Link href="/admin/dashboard">
            <div className="flex items-center gap-2 mb-0.5">
              <GraduationCap size={20} style={{ color: "var(--color-primary)" }} />
              <span className="font-extrabold text-sm" style={{ color: "var(--color-primary)" }}>
                PPDB Admin
              </span>
            </div>
            <p className="text-xs text-gray-400">Vocational Portal</p>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-nav-item ${active ? "active" : ""}`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Admin User */}
        <div className="p-3 border-t border-gray-100">
          <div className="flex items-center gap-2 p-2 mb-2">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style={{ background: "var(--color-charcoal)" }}
            >
              {ppdbUser.displayName?.[0]?.toUpperCase() ?? "A"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{ppdbUser.displayName}</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>

          <button className="btn btn-primary w-full text-sm">
            <Download size={14} /> Export Report
          </button>

          <button
            onClick={() => signOut().then(() => router.push("/login"))}
            className="sidebar-nav-item mt-1 text-red-500 w-full"
            style={{ color: "#EF4444" }}
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header
          className="h-14 flex items-center justify-between px-6 border-b gap-4"
          style={{ background: "var(--color-white)", borderColor: "var(--color-gray-100)" }}
        >
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-gray-800">Admin Control Panel</h2>
            <span
              className="badge badge-blue text-xs"
              style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}
            >
              — {waveInfo.label}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--color-gray-400)" }}
              />
              <input
                className="input-field pl-8 text-sm py-1.5"
                style={{ width: "200px" }}
                placeholder="Search applicant..."
              />
            </div>

            <span className="text-sm text-gray-500 hidden lg:block">
              {new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>

            <button className="p-2 rounded-lg hover:bg-gray-50 transition-colors relative">
              <Bell size={18} style={{ color: "var(--color-gray-500)" }} />
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: "var(--color-primary)" }}
              />
            </button>
            <button className="p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <HelpCircle size={18} style={{ color: "var(--color-gray-500)" }} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
