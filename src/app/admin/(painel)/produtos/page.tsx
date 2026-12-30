import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Confirm, QuickButton } from "@/components/admin/confirm";
import { Notice, Title, type Query } from "@/components/admin/ui";
import { Photo } from "@/components/photo";
import { deleteProduct, toggleProduct } from "@/lib/actions/content";
import { ADMIN_PAGE, listProducts } from "@/lib/admin-data";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Peças" };
export default async function Products({ searchParams }: { searchParams: Query }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : "";
  const page = Math.max(1, Number.parseInt(String(sp.pagina ?? 1), 10) || 1);
  const { items, total } = await listProducts(q, page);
  const pages = Math.ceil(total / ADMIN_PAGE);
  const href = (n: number) => `/admin/produtos?${new URLSearchParams({ ...(q && { q }), pagina: String(n) })}`;
  return (
    <>
      <Title action={{ href: "/admin/produtos/nova", label: "Cadastrar peça" }}>Peças</Title>
      {sp.aviso === "salva" && <Notice>Peça salva.</Notice>}
      {sp.aviso === "excluida" && <Notice>Peça excluída.</Notice>}
      <Form action="/admin/produtos" className="flex gap-2">
        <label className="grow"><span className="sr-only">Buscar peça por nome ou código</span><input className="entrada" type="search" name="q" defaultValue={q} placeholder="Buscar por nome ou código" /></label>
        <button className="botao">Buscar</button>
      </Form>
      {items.length === 0 && <div className="caixa"><p>{q ? "Nenhuma peça encontrada." : "Nenhuma peça cadastrada ainda. Comece pela primeira."}</p></div>}
      <ul className="grid gap-4">
        {items.map((p) => (
          <li key={p.id} className="caixa grid grid-cols-[5.5rem_1fr] gap-4 sm:gap-6">
            <div className="aspect-[3/4] overflow-hidden rounded-lg"><Photo path={p.images[0]!} alt="" sizes="96px" /></div>
            <div className="grid content-start gap-3">
              <div><h2>{p.name}</h2><p className="dica">{p.code} · {money(p.price_cents)}</p></div>
              <div className="flex flex-wrap gap-2">
                {!p.active && <span className="situacao">Escondida</span>}
                <span className={`situacao ${p.available ? "situacao-ativa" : ""}`}>{p.available ? "Disponível" : "Esgotada"}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link className="botao" href={`/admin/produtos/${p.id}`}>Editar<span className="sr-only">: {p.name}</span></Link>
                <QuickButton action={toggleProduct} id={p.id} field="available" value={String(!p.available)} about={p.name}>{p.available ? "Marcar esgotada" : "Marcar disponível"}</QuickButton>
                <Confirm danger action={deleteProduct} id={p.id} trigger="Excluir" about={p.name} title="Excluir esta peça?" text={`“${p.name}” será apagada para sempre, com as fotos. Para só tirar do site, edite e desmarque “Mostrar no site”.`} confirm="Excluir" />
              </div>
            </div>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="Páginas" className="flex items-center justify-center gap-4">
          {page > 1 && <Link className="botao" href={href(page - 1)}>Anterior</Link>}<span>Página {page} de {pages}</span>{page < pages && <Link className="botao" href={href(page + 1)}>Próxima</Link>}
        </nav>
      )}
    </>
  );
}
