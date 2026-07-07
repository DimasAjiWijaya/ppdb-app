import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PPDB Online — Masuk",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
