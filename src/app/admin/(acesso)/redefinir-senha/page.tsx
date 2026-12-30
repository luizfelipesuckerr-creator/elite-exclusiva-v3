import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/admin/access-forms";

export const metadata: Metadata = { title: "Criar senha", referrer: "no-referrer" };
export default async function Reset({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const token = typeof sp.token_hash === "string" ? sp.token_hash : "";
  const code = typeof sp.code === "string" ? sp.code : "";
  return (
    <>
      <h1 className="mb-6">Criar nova senha</h1>
      {token || code ? <ResetForm token={token} code={code} /> : (
        <div className="grid gap-5"><p>Este link expirou ou já foi usado.</p><Link className="botao botao-forte" href="/admin/esqueci-senha">Pedir um novo link</Link></div>
      )}
    </>
  );
}
