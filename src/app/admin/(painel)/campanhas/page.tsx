import type { Metadata } from "next";
import Link from "next/link";
import { Confirm } from "@/components/admin/confirm";
import { Notice, StatusTag, Title, type Query } from "@/components/admin/ui";
import { Photo } from "@/components/photo";
import { deleteCampaign } from "@/lib/actions/content";
import { listCampaigns } from "@/lib/admin-data";
import { dateInput, dateShort, periodStatus } from "@/lib/format";

export const metadata: Metadata = { title: "Campanhas" };
export default async function Campaigns({ searchParams }: { searchParams: Query }) {
  const { aviso } = await searchParams;
  const list = await listCampaigns();
  return (
    <>
      <Title action={{ href: "/admin/campanhas/nova", label: "Criar campanha" }}>Campanhas</Title>
      <p className="max-w-2xl">A campanha é a seção especial da página inicial, como Fim de ano ou Dia das Mães. Ela entra e sai sozinha nas datas escolhidas. Para usar de novo no ano seguinte, edite e troque as datas.</p>
      {aviso === "salva" && <Notice>Campanha salva.</Notice>}
      {aviso === "excluida" && <Notice>Campanha excluída.</Notice>}
      {list.length === 0 && <div className="caixa"><p>Nenhuma campanha cadastrada.</p></div>}
      <ul className="grid gap-4">
        {list.map((c) => (
          <li key={c.id} className="caixa grid gap-5 sm:grid-cols-[7.5rem_1fr]">
            <div className="aspect-[3/4] w-28 overflow-hidden rounded-lg sm:w-full"><Photo path={c.image} alt="" sizes="120px" /></div>
            <div className="grid content-start gap-3">
              <div className="flex flex-wrap items-center gap-3"><h2>{c.label}</h2><StatusTag status={periodStatus(c)} /></div>
              <p>{c.title}<br />{dateShort(c.starts_at)} a {dateShort(dateInput(new Date(Date.parse(c.ends_at) - 1)) + "T12:00:00Z")}</p>
              <div className="flex flex-wrap gap-2.5">
                <Link className="botao" href={`/admin/campanhas/${c.id}`}>Editar<span className="sr-only">: {c.label}</span></Link>
                <Confirm danger action={deleteCampaign} id={c.id} trigger="Excluir" about={c.label} title="Excluir esta campanha?" text={`“${c.label}” será apagada para sempre.`} confirm="Excluir" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
