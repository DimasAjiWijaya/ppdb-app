import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "PPDB Online — Penerimaan Peserta Didik Baru",
  description:
    "Sistem pendaftaran peserta didik baru SMK online. Daftar, upload dokumen, ikuti tes, dan pantau hasilnya secara real-time.",
  keywords: "PPDB, SMK, pendaftaran siswa baru, online, sekolah kejuruan",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          {children}
          <Toaster position="top-right" toastOptions={{ style: { fontSize: '14px', borderRadius: '12px' } }} />
        </AuthProvider>
      </body>
    </html>
  );
}
