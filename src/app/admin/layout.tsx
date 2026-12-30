import type { Metadata } from "next";
import { connection } from "next/server";
import "@/styles/admin.css";

export const metadata: Metadata = { title: { default: "Painel", template: "%s | Painel Elite Exclusiva" }, robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return <div className="painel">{children}</div>;
}
