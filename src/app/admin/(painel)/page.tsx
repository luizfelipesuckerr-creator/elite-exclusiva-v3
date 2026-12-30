import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { StatusTag } from "@/components/admin/ui";
import { adminSettings, listPromotions } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { dateShort, periodStatus, type Status } from "@/lib/format";

export const metadata: Metadata = { title: "Início" };
export default async function Dashboard() {
  const [admin, promotions, settings] = await Promise.all([requireAdmin(), listPromotions(), adminSettings()]);
  const withStatus = promotions.map((p) => ({ ...p, status: periodStatus(p) }));
  const count = (s: Status) => withStatus.filter((p) => p.status === s).length;
  const live = withStatus.filter((p) => p.status === "ativa" || p.status === "agendada").sort((a, b) => a.ends_at.localeCompare(b.ends_at)).slice(0, 6);
  const numbers: [string, number, string][] = [
    ["Cadastradas", promotions.length, "/admin/promocoes"], ["No ar", count("ativa"), "/admin/promocoes?ver=ativa"],
    ["Agendadas", count("agendada"), "/admin/promocoes?ver=agendada"], ["Encerradas", count("encerrada"), "/admin/promocoes?ver=encerrada"],
  ];
  return (
    <>
      <h1>Olá, {admin.name.split(" ")[0]}</h1>
      {admin.role === "owner" && !settings.whatsapp && (
        <div className="caixa flex flex-wrap items-center justify-between gap-4 border-[#d8bd82]! bg-[#fbf6ea]!">
          <p className="max-w-xl"><strong>Falta o WhatsApp da loja.</strong> Enquanto isso, os botões de compra abrem o Instagram.</p>
          <Link className="botao" href="/admin/loja">Cadastrar número</Link>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Link className="botao botao-forte min-h-20! text-lg!" href="/admin/promocoes/nova"><Icon name="tag" />Criar promoção</Link>
        <Link className="botao min-h-20! text-lg!" href="/admin/produtos/nova"><Icon name="hanger" />Cadastrar peça</Link>
      </div>
      <section className="grid gap-4">
        <h2>Promoções</h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {numbers.map(([label, n, href]) => (
            <li key={label}><Link href={href} className="caixa block transition-colors hover:border-[#1a1917]!"><span className="block text-4xl font-semibold tabular-nums">{n}</span><span>{label}</span></Link></li>
          ))}
        </ul>
      </section>
      <section className="caixa grid gap-2">
        <h2>No ar e próximas</h2>
        {live.length === 0 && <p className="dica">Nenhuma promoção no ar ou agendada.</p>}
        <ul className="divide-y divide-[#dedad1]">
          {live.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
              <div><p className="font-semibold">{p.name}</p><p className="dica">{dateShort(p.starts_at)} a {dateShort(p.ends_at)}</p></div>
              <div className="flex items-center gap-4"><StatusTag status={p.status} /><Link className="botao" href={`/admin/promocoes/${p.id}`}>Editar<span className="sr-only">: {p.name}</span></Link></div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
