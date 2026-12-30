import Link from "next/link";
import { productMessage } from "@/lib/contact";
import { SITE_URL } from "@/lib/site";
import type { CatalogItem } from "@/lib/types";
import { ContactButton } from "./contact-button";
import { Photo } from "./photo";
import { DiscountTag, Price } from "./price";

const SIZES = "(min-width: 64rem) 19rem, (min-width: 40rem) 33vw, 50vw";

export function ProductCard({ product: p, heading: H = "h3" }: { product: CatalogItem; heading?: "h2" | "h3" }) {
  return (
    <article className="flex flex-col">
      <Link href={`/produto/${p.slug}`} className="swap hover-zoom group block flex-1">
        <div className="frame aspect-[3/4]">
          <Photo path={p.images[0]!} alt={p.name} sizes={SIZES} className={p.available ? "" : "opacity-55"} />
          {p.images[1] && p.available && <Photo path={p.images[1]} alt="" sizes={SIZES} className="photo-back" />}
          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            {!p.available && <span className="tag bg-ink text-white">Esgotado</span>}
            {p.available && p.promo_price_cents != null && <DiscountTag original={p.price_cents} promo={p.promo_price_cents} />}
            {p.available && p.is_new && <span className="tag bg-white text-ink">Novidade</span>}
          </div>
        </div>
        <H className="mt-4 font-sans text-[1.0625rem] font-medium leading-snug tracking-normal group-hover:text-gold-light">{p.name}</H>
        <div className="mt-1"><Price original={p.price_cents} promo={p.promo_price_cents} /></div>
      </Link>
      {p.available && (
        <ContactButton variant="line" className="mt-3 w-full px-2!" label="Tenho interesse" about={p.name} message={productMessage(p, `${SITE_URL}/produto/${p.slug}`)} />
      )}
    </article>
  );
}

export const ProductGrid = ({ items, heading }: { items: CatalogItem[]; heading?: "h2" | "h3" }) => (
  <ul className="grid grid-cols-2 gap-x-3.5 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
    {items.map((p) => <li key={p.id} className="grid"><ProductCard product={p} heading={heading} /></li>)}
  </ul>
);
