import Link from "next/link";
import { getCatalog, getCategories, PAGE_SIZE, type CatalogQuery } from "@/lib/data";
import { occasionName, SIZES, SORTS, type Sort } from "@/lib/site";
import { Empty } from "./empty";
import { Filters } from "./filters";
import { ProductGrid } from "./product-card";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Lista de peças com busca, filtros e páginas; usada em Coleções, categorias e Novidades. */
export async function Listing({ base, fixed = {}, searchParams }: { base: string; fixed?: CatalogQuery; searchParams: SearchParams }) {
  const raw = await searchParams;
  const one = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string).slice(0, 60) : undefined);
  const q = one("q")?.trim() || undefined;
  const size = SIZES.find((s) => s === one("tamanho"));
  const sort = (one("ordem") ?? "") in SORTS ? (one("ordem") as Sort) : undefined;
  const occasion = occasionName(one("ocasiao") ?? "") ? one("ocasiao") : undefined;
  const page = Math.min(500, Math.max(1, Number.parseInt(one("pagina") ?? "1", 10) || 1));

  const [{ items, total }, categories] = await Promise.all([
    getCatalog({ ...fixed, q, size, sort, occasion, page }), getCategories(),
  ]);
  const pages = Math.ceil(total / PAGE_SIZE);
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ ocasiao: occasion, q, tamanho: size, ordem: sort, pagina: p > 1 ? String(p) : undefined })) if (v) sp.set(k, v);
    return `${base}${sp.size ? `?${sp}` : ""}`;
  };
  const filtered = Boolean(q || size || occasion);

  return (
    <div className="wrap grid gap-8 pb-24">
      <nav aria-label="Categorias" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none]">
        <ul className="flex gap-2.5 py-1">
          <li><Link className="chip" href="/colecoes" aria-current={base === "/colecoes" ? "page" : undefined}>Tudo</Link></li>
          {categories.map((c) => (
            <li key={c.id}><Link className="chip" href={`/colecoes/${c.slug}`} aria-current={base === `/colecoes/${c.slug}` ? "page" : undefined}>{c.name}</Link></li>
          ))}
          <li><Link className="chip" href="/novidades" aria-current={base === "/novidades" ? "page" : undefined}>Novidades</Link></li>
        </ul>
      </nav>
      <Filters action={base} q={q} size={size} sort={sort} occasion={occasion} />
      {(filtered || total > 0) && (
        <p role="status" className="flex flex-wrap items-center gap-x-5 text-[#cfcfcf]">
          <span>{total === 1 ? "1 peça" : `${total} peças`}{occasion && ` para ${occasionName(occasion)}`}{q && ` em “${q}”`}</span>
          {filtered && <Link href={base} className="link-gold"><span>Limpar filtros</span></Link>}
        </p>
      )}
      {items.length > 0 ? <ProductGrid items={items} heading="h2" /> : (
        <Empty
          title={filtered ? "Nenhuma peça com esses filtros" : "Novas peças em breve"}
          text={filtered ? "Limpe os filtros para ver tudo ou pergunte à loja: ajudamos você a encontrar." : "Esta coleção está sendo preparada. Veja os looks no Instagram ou fale com a loja."}
        />
      )}
      {pages > 1 && (
        <nav aria-label="Páginas" className="flex items-center justify-center gap-4 pt-6">
          {page > 1 && <Link className="btn-line" rel="prev" href={href(page - 1)}>Anterior</Link>}
          <span>Página {page} de {pages}</span>
          {page < pages && <Link className="btn-line" rel="next" href={href(page + 1)}>Próxima</Link>}
        </nav>
      )}
    </div>
  );
}
