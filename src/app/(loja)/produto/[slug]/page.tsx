import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactButton } from "@/components/contact-button";
import { Gallery } from "@/components/gallery";
import { JsonLd } from "@/components/json-ld";
import { DiscountTag, Price } from "@/components/price";
import { ProductGrid } from "@/components/product-card";
import { productMessage } from "@/lib/contact";
import { getCatalog, getProduct } from "@/lib/data";
import { dateLong, money } from "@/lib/format";
import { photoUrl } from "@/lib/photo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const description = (p.description || `${p.name} em ${p.category_name}. ${money(p.final_price_cents)}.`).replace(/\s+/g, " ").slice(0, 155);
  return { title: p.name, description, alternates: { canonical: `/produto/${p.slug}` }, openGraph: { title: p.name, description, images: [photoUrl(p.images[0]!, 960)] } };
}

const List = ({ label, items }: { label: string; items: string[] }) => items.length ? (
  <div>
    <h2 className="mb-2.5 font-sans text-base font-medium tracking-normal text-soft">{label}</h2>
    <ul className="flex flex-wrap gap-2">{items.map((s) => <li key={s} className="grid min-h-11 min-w-11 place-items-center rounded-md border border-white/25 px-3">{s}</li>)}</ul>
  </div>
) : null;

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const { items: related } = await getCatalog({ category: p.category_slug, exclude: p.id, limit: 4 });
  const url = `${SITE_URL}/produto/${p.slug}`;
  const abs = (path: string) => new URL(photoUrl(path, 1600), SITE_URL).href;

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.code, url, image: p.images.map(abs),
        ...(p.description && { description: p.description }), category: p.category_name,
        offers: {
          "@type": "Offer", url, priceCurrency: "BRL", price: (p.final_price_cents / 100).toFixed(2),
          availability: `https://schema.org/${p.available ? "InStock" : "OutOfStock"}`, seller: { "@type": "Organization", name: SITE_NAME },
          ...(p.promo_ends_at && { priceValidUntil: p.promo_ends_at.slice(0, 10) }),
        },
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Coleções", item: `${SITE_URL}/colecoes` },
          { "@type": "ListItem", position: 2, name: p.category_name, item: `${SITE_URL}/colecoes/${p.category_slug}` },
          { "@type": "ListItem", position: 3, name: p.name },
        ],
      }} />
      <article className="wrap grid gap-10 pt-24 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:pt-36">
        <Gallery images={p.images} name={p.name} />
        <div className="grid content-start gap-7 lg:sticky lg:top-32 lg:self-start">
          <nav aria-label="Você está em">
            <ol className="flex flex-wrap items-center gap-2 text-[#cfcfcf]">
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href="/colecoes">Coleções</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href={`/colecoes/${p.category_slug}`}>{p.category_name}</Link></li>
            </ol>
          </nav>
          <h1 className="text-[clamp(2.4rem,4.4vw,3.75rem)]">{p.name}</h1>
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center gap-4">
              <Price original={p.price_cents} promo={p.promo_price_cents} large />
              {p.promo_price_cents != null && <DiscountTag original={p.price_cents} promo={p.promo_price_cents} />}
            </div>
            {p.promo_ends_at && <p className="text-[#cfcfcf]">Oferta válida até {dateLong(p.promo_ends_at)}.</p>}
          </div>
          <List label="Tamanhos" items={p.sizes} />
          <List label="Cores" items={p.colors} />
          <div className="grid gap-3">
            {!p.available && <p className="font-medium text-gold-light">Esta peça está esgotada. Pergunte sobre a reposição.</p>}
            <ContactButton className="w-full!" label={p.available ? "Tenho interesse neste produto" : "Perguntar sobre reposição"} message={productMessage(p, url)} />
            <p className="text-[0.9375rem] text-soft">Código {p.code}. A loja confirma tamanho, cor e disponibilidade na conversa.</p>
          </div>
          {p.description && <p className="whitespace-pre-line border-t border-line pt-6 text-[#e2e2e2]">{p.description}</p>}
        </div>
      </article>
      {related.length > 0 ? (
        <section className="section wrap"><h2 className="title mb-10">Você também pode gostar</h2><ProductGrid items={related} /></section>
      ) : <div className="h-24" />}
    </>
  );
}
