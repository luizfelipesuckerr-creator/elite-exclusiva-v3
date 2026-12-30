import type { Metadata } from "next";
import Link from "next/link";
import { Confirm, QuickButton } from "@/components/admin/confirm";
import { Notice, StatusTag, Title, type Query } from "@/components/admin/ui";
import { Photo } from "@/components/photo";
import { deletePromotion, endPromotion, togglePromotion } from "@/lib/actions/content";
import { listPromotions } from "@/lib/admin-data";
import { dateShort, money, periodStatus, type Status } from "@/lib/format";

export const metadata: Metadata = { title: "Promoções" };
const TABS: [string, Status | undefined][] = [["Todas", undefined], ["No ar", "ativa"], ["Agendadas", "agendada"], ["Encerradas", "encerrada"], ["Desligadas", "desativada"]];
const NOTICES: Record<string, string> = {
  ativa: "Promoção salva. Ela já está no site.", agendada: "Promoção salva. Ela entra no site sozinha na data marcada.",
  encerrada: "Promoção salva. Como o período já terminou, ela não aparece no site.", desativada: "Promoção salva, mas desligada: não aparece no site.",
  excluida: "Promoção excluída.",
};
export default async function Promotions({ searchParams }: { searchParams: Query }) {
  const { ver, aviso } = await searchParams;
  const all = (await listPromotions()).map((p) => ({ ...p, status: periodStatus(p) }));
  const list = TABS.some(([, s]) => s && s === ver) ? all.filter((p) => p.status === ver) : all;
  const notice = typeof aviso === "string" ? NOTICES[aviso] : undefined;
  return (
    <>
      <Title action={{ href: "/admin/promocoes/nova", label: "Criar promoção" }}>Promoções</Title>
      {notice && <Notice>{notice}</Notice>}
      <nav aria-label="Filtrar promoções" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {TABS.map(([label, s]) => (
          <Link key={label} href={s ? `/admin/promocoes?ver=${s}` : "/admin/promocoes"} aria-current={(s ?? undefined) === ver ? "page" : undefined}
            className="botao min-h-11! whitespace-nowrap aria-current:bg-ink! aria-current:text-white!">{label} ({s ? all.filter((p) => p.status === s).length : all.length})</Link>
        ))}
      </nav>
      {list.length === 0 && <div className="caixa"><p>Nenhuma promoção aqui ainda.</p></div>}
      <ul className="grid gap-4">
        {list.map((p) => (
          <li key={p.id} className="caixa grid gap-5 sm:grid-cols-[7.5rem_1fr]">
            <div className="aspect-[3/4] w-28 overflow-hidden rounded-lg sm:w-full"><Photo path={p.image} alt="" sizes="120px" /></div>
            <div className="grid content-start gap-3">
              <div className="flex flex-wrap items-center gap-3"><h2>{p.name}</h2><StatusTag status={p.status} />{p.is_main && <span className="situacao">Destaque</span>}</div>
              <p>{p.promo_price_cents != null ? <>De <s>{money(p.original_price_cents!)}</s> por <strong>{money(p.promo_price_cents)}</strong></> : "Promoção geral"}<br />{dateShort(p.starts_at)} a {dateShort(p.ends_at)}</p>
              <div className="flex flex-wrap gap-2.5">
                <Link className="botao" href={`/admin/promocoes/${p.id}`}>Editar<span className="sr-only">: {p.name}</span></Link>
                {p.status !== "encerrada" && <QuickButton action={togglePromotion} id={p.id} field="active" value={String(!p.active)} about={p.name}>{p.active ? "Desligar" : "Ligar"}</QuickButton>}
                {p.status === "ativa" && <Confirm action={endPromotion} id={p.id} trigger="Encerrar agora" about={p.name} title="Encerrar esta promoção?" text={`“${p.name}” sai do site imediatamente e o preço volta ao normal.`} confirm="Encerrar" />}
                <Confirm danger action={deletePromotion} id={p.id} trigger="Excluir" about={p.name} title="Excluir esta promoção?" text={`“${p.name}” será apagada para sempre, com a foto.`} confirm="Excluir" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
