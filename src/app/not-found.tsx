import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Página não encontrada" };
export default async function NotFound() {
  await connection();
  return (
    <main className="wrap grid min-h-screen content-center justify-items-start gap-6 py-28">
      <Logo />
      <h1 className="title">Esta página não existe mais</h1>
      <p className="lead">A peça pode ter saído da vitrine ou o endereço foi digitado errado.</p>
      <Link href="/colecoes" className="glass-btn glass-btn--primary glass-btn--auto">Ver coleções</Link>
    </main>
  );
}
