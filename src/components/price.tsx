import { discount, money } from "@/lib/format";

export function Price({ original, promo, large }: { original: number; promo?: number | null; large?: boolean }) {
  const size = large ? "text-3xl" : "text-lg";
  if (promo == null) return <p className={`${size} font-medium tabular-nums`}>{money(original)}</p>;
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 tabular-nums">
      <span className="text-[#cfcfcf]"><span className="sr-only">Preço original: </span><s>{money(original)}</s></span>
      <span className={`${size} font-semibold text-gold-light`}><span className="sr-only">Preço promocional: </span>{money(promo)}</span>
    </p>
  );
}

export const DiscountTag = ({ original, promo }: { original: number; promo: number }) => {
  const pct = discount(original, promo);
  return pct > 0 ? <span className="tag bg-gold text-ink"><span className="sr-only">Desconto de </span>{pct}%<span aria-hidden="true"> off</span></span> : null;
};
