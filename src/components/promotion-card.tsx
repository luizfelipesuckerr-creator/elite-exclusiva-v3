import Link from "next/link";
import { promotionMessage } from "@/lib/contact";
import { dateShort } from "@/lib/format";
import type { PublicPromotion } from "@/lib/types";
import { ContactButton } from "./contact-button";
import { Photo } from "./photo";
import { DiscountTag, Price } from "./price";

const Period = ({ p }: { p: PublicPromotion }) => (
  <p className="text-[0.9375rem] text-[#cfcfcf]">
    De <time dateTime={p.starts_at}>{dateShort(p.starts_at)}</time> até <time dateTime={p.ends_at}>{dateShort(p.ends_at)}</time>
  </p>
);
const Prices = ({ p, large }: { p: PublicPromotion; large?: boolean }) =>
  p.original_price_cents != null && p.promo_price_cents != null ? (
    <Price original={p.original_price_cents} promo={p.promo_price_cents} large={large} />
  ) : null;
const See = ({ p }: { p: PublicPromotion }) => {
  const href = p.product ? `/produto/${p.product.slug}` : p.category ? `/colecoes/${p.category.slug}` : null;
  return href ? <Link href={href} className="link-gold"><span>{p.product ? "Ver a peça" : `Ver ${p.category!.name.toLowerCase()}`}</span></Link> : null;
};

/** Banner principal. No celular o cartão de vidro só encosta na base da foto, para não cobrir a roupa. */
export function PromotionBanner({ promotion: p, priority, heading: H = "h2" }: { promotion: PublicPromotion; priority?: boolean; heading?: "h2" | "h3" }) {
  return (
    <article className="frame md:grid md:min-h-[40rem]">
      <div className="aspect-[4/5] md:absolute md:inset-0 md:left-[34%] md:aspect-auto"><Photo path={p.image} alt={p.name} sizes="(min-width: 48rem) 66vw, 100vw" priority={priority} position="50% 22%" /></div>
      <div className="glass-card glass-card--glow relative z-10 m-3 -mt-20 grid gap-4 p-6! md:m-10 md:max-w-md md:self-center md:p-9!">
        {p.promo_price_cents != null && <div><DiscountTag original={p.original_price_cents!} promo={p.promo_price_cents} /></div>}
        <H className="text-4xl md:text-5xl">{p.name}</H>
        {p.description && <p className="whitespace-pre-line">{p.description}</p>}
        <Prices p={p} large />
        <Period p={p} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <ContactButton label="Quero aproveitar" about={p.name} message={promotionMessage({ name: p.name, code: p.product?.code })} />
          <See p={p} />
        </div>
      </div>
    </article>
  );
}

export function PromotionCard({ promotion: p, heading: H = "h3" }: { promotion: PublicPromotion; heading?: "h2" | "h3" }) {
  return (
    <article className="flex flex-col gap-3">
      <div className="frame aspect-[4/5]">
        <Photo path={p.image} alt={p.name} sizes="(min-width: 64rem) 26rem, (min-width: 40rem) 50vw, 100vw" />
        {p.promo_price_cents != null && <div className="absolute left-3 top-3"><DiscountTag original={p.original_price_cents!} promo={p.promo_price_cents} /></div>}
      </div>
      <H className="mt-1 text-[1.75rem]">{p.name}</H>
      {p.description && <p className="whitespace-pre-line text-[#cfcfcf]">{p.description}</p>}
      <Prices p={p} />
      <Period p={p} />
      <div className="mt-auto flex flex-wrap items-center gap-x-5 pt-1">
        <ContactButton variant="line" label="Quero aproveitar" about={p.name} message={promotionMessage({ name: p.name, code: p.product?.code })} />
        <See p={p} />
      </div>
    </article>
  );
}
