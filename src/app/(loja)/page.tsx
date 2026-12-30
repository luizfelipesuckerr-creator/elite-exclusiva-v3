import type { Metadata } from "next";
import Link from "next/link";
import { CampaignSection } from "@/components/campaign";
import { Empty } from "@/components/empty";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { Photo } from "@/components/photo";
import { ProductGrid } from "@/components/product-card";
import { PromotionBanner, PromotionCard } from "@/components/promotion-card";
import { getCampaign, getCatalog, getCategories, getPromotions, getSettings } from "@/lib/data";
import { photoUrl } from "@/lib/photo";
import { INSTAGRAM, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Ritmo de lookbook: larguras que se alternam entre as duas linhas.
const SPANS = ["lg:col-span-5", "lg:col-span-4", "lg:col-span-3", "lg:col-span-3", "lg:col-span-4", "lg:col-span-5"];

const Heading = ({ title, href, cta }: { title: string; href?: string; cta?: string }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
    <h2 className="title">{title}</h2>
    {href && <Link href={href} className="link-gold"><span>{cta}</span><Icon name="arrow" /></Link>}
  </div>
);

export default async function Home() {
  const [settings, categories, campaign, promotions, news, popular, latest] = await Promise.all([
    getSettings(), getCategories(), getCampaign(), getPromotions(),
    getCatalog({ isNew: true, limit: 8 }), getCatalog({ popular: true, limit: 8 }), getCatalog({ limit: 8 }),
  ]);
  const cards = [
    ...categories.slice(0, 5).map((c) => ({ href: `/colecoes/${c.slug}`, name: c.name, image: c.image })),
    { href: "/novidades", name: "Novidades", image: news.items[0]?.images[0] ?? "editorial/novidades" },
  ];
  const [main, ...others] = promotions;

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ClothingStore", name: SITE_NAME, url: SITE_URL, sameAs: [INSTAGRAM.url],
        image: new URL(photoUrl(settings.hero_image, 1600), SITE_URL).href,
        ...(settings.whatsapp && { telephone: `+${settings.whatsapp}` }), ...(settings.address && { address: settings.address }),
      }} />

      <section className="relative grid min-h-[100svh] items-end lg:items-center" aria-labelledby="hero-title">
        <div className="hero-photo absolute inset-0 bottom-[34%] overflow-hidden lg:bottom-0 lg:left-[45%]">
          <Photo path={settings.hero_image} alt="" sizes="(min-width: 64rem) 58vw, 100vw" priority position="50% 18%" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#080808,transparent_38%)] lg:hidden" />
        </div>
        <div className="wrap relative pb-32 lg:pb-0">
          <div className="hero-copy grid max-w-xl justify-items-start gap-6">
            <h1 id="hero-title" className="text-[clamp(3.1rem,8.4vw,6.75rem)] leading-[0.95]">{settings.hero_title}</h1>
            <p className="max-w-md text-lg text-[#e6e6e6]">{settings.hero_text}</p>
            <div className="flex w-full flex-wrap gap-3">
              <Link href="/colecoes" className="glass-btn glass-btn--primary glass-btn--auto max-sm:w-full!">Conheça nossas coleções</Link>
              <Link href="/novidades" className="glass-btn glass-btn--tertiary glass-btn--auto max-sm:w-full!">Ver novidades</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section wrap">
        <Heading title="Encontre o seu estilo" href="/colecoes" cta="Ver todas as peças" />
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
          {cards.map((c, i) => (
            <li key={c.href} className={`reveal ${SPANS[i]}`}>
              <Link href={c.href} className="frame hover-zoom group block aspect-[3/4] lg:aspect-auto lg:h-[34rem]">
                <Photo path={c.image} alt="" sizes="(min-width: 64rem) 34rem, 50vw" position="50% 20%" />
                <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_8_8/0.85),transparent_46%)]" />
                <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 lg:inset-x-6 lg:bottom-5">
                  <span className="font-display text-[1.6rem] leading-none lg:text-4xl">{c.name}</span>
                  <Icon name="arrow" className="hidden text-gold-light transition-transform duration-500 group-hover:translate-x-1 sm:block" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {campaign && <CampaignSection campaign={campaign} />}

      {main && (
        <section className="section wrap">
          <Heading title="Ofertas especiais" href="/promocoes" cta="Ver todas as ofertas" />
          <PromotionBanner promotion={main} heading="h3" />
          {others.length > 0 && (
            <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {others.slice(0, 3).map((p) => <li key={p.id} className="reveal grid"><PromotionCard promotion={p} /></li>)}
            </ul>
          )}
        </section>
      )}

      {news.items.length > 0 && (
        <section className="section wrap border-t border-line">
          <Heading title="Acabaram de chegar" href="/novidades" cta="Ver novidades" />
          <ProductGrid items={news.items} />
        </section>
      )}
      {popular.items.length > 0 && (
        <section className="section wrap border-t border-line">
          <Heading title="As mais procuradas" href="/colecoes" cta="Ver todas as peças" />
          <ProductGrid items={popular.items} />
        </section>
      )}
      {!news.items.length && !popular.items.length && latest.items.length > 0 && (
        <section className="section wrap border-t border-line">
          <Heading title="Na vitrine" href="/colecoes" cta="Ver todas as peças" />
          <ProductGrid items={latest.items} />
        </section>
      )}
      {latest.items.length === 0 && (
        <section className="wrap pb-20">
          <Empty title="A vitrine está sendo preparada" text="As peças da loja estão chegando ao site. Enquanto isso, veja os looks no Instagram ou fale com a gente." />
        </section>
      )}

      <section className="relative overflow-hidden border-t border-line">
        <div className="absolute inset-0"><Photo path="editorial/vitrine" alt="" sizes="100vw" /><div className="absolute inset-0 bg-ink/72" /></div>
        <div className="wrap section relative grid justify-items-start gap-6">
          <h2 className="title max-w-3xl">Os looks do dia estão no Instagram</h2>
          <p className="lead text-white!">Acompanhe as peças que acabaram de chegar e converse com a loja pelo direct.</p>
          <a className="glass-btn glass-btn--tertiary glass-btn--auto" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
            <Icon name="instagram" />Seguir {INSTAGRAM.handle}<span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </section>
    </>
  );
}
