"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  CreditCard,
  Wrench,
  GraduationCap,
  Bell,
  User,
  HelpCircle,
  LogOut,
} from "lucide-react";
import { signOut } from "@/lib/firebase/auth";

const navItems = [
  { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/student/application", label: "My Application", icon: FileText },
  { href: "/student/exam", label: "Test/Exam", icon: BookOpen },
  { href: "/student/payment", label: "Payment", icon: CreditCard },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const { ppdbUser, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!ppdbUser) {
      router.replace("/login");
    } else if (ppdbUser.role === "admin") {
      router.replace("/admin/dashboard");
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
          <Link href="/student/dashboard" className="flex items-center gap-2">
            <GraduationCap size={22} style={{ color: "var(--color-primary)" }} />
            <span className="font-extrabold text-base" style={{ color: "var(--color-primary)" }}>
              PPDB Online
            </span>
          </Link>
        </div>

        {/* User Card */}
        <div className="mx-3 mt-4 p-3 rounded-xl" style={{ background: "var(--color-gray-50)" }}>
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style={{ background: "var(--color-primary)" }}
            >
              {ppdbUser.displayName?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{ppdbUser.displayName}</p>
              <p className="text-xs text-gray-400 truncate">
                {ppdbUser.applicationId
                  ? `ID: ${ppdbUser.applicationId.slice(0, 12)}`
                  : "Belum mendaftar"}
              </p>
            </div>
          </div>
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

        {/* Footer */}
        <div className="p-3 border-t border-gray-100 space-y-0.5">
          <a href="#" className="sidebar-nav-item">
            <HelpCircle size={16} />
            Help Center
          </a>
          <button
            onClick={() => signOut().then(() => router.push("/login"))}
            className="sidebar-nav-item text-red-500 hover:bg-red-50"
            style={{ color: "#EF4444" }}
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header
          className="h-14 flex items-center justify-between px-6 border-b"
          style={{ background: "var(--color-white)", borderColor: "var(--color-gray-100)" }}
        >
          <div />
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <Bell size={18} style={{ color: "var(--color-gray-500)" }} />
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: "var(--color-primary)" }}
              />
            </button>
            <button className="p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <User size={18} style={{ color: "var(--color-gray-500)" }} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto student-main-content">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav">
        {[
          { href: "/student/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
          { href: "/student/application", label: "Apply", icon: <FileText size={20} /> },
          { href: "/student/exam", label: "Exam", icon: <BookOpen size={20} /> },
          { href: "/student/payment", label: "Payment", icon: <CreditCard size={20} /> },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`bottom-nav-item ${pathname === item.href ? "active" : ""}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
