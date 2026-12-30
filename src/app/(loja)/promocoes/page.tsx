import type { Metadata } from "next";
import { Empty } from "@/components/empty";
import { PageHeader } from "@/components/page-header";
import { PromotionBanner, PromotionCard } from "@/components/promotion-card";
import { getPromotions } from "@/lib/data";

export const metadata: Metadata = {
  title: "Ofertas especiais", alternates: { canonical: "/promocoes" },
  description: "Promoções vigentes da Elite Exclusiva, com preço, desconto e período de validade.",
};
export default async function Promotions() {
  const [main, ...others] = await getPromotions();
  return (
    <>
      <PageHeader title="Ofertas especiais" text="Só aparecem aqui promoções que estão valendo agora." />
      <div className="wrap grid gap-14 pb-24">
        {!main && <Empty title="Nenhuma oferta ativa no momento" text="As próximas promoções aparecem aqui assim que começarem. No Instagram você fica sabendo primeiro." />}
        {main && <PromotionBanner promotion={main} priority />}
        {others.length > 0 && (
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => <li key={p.id} className="grid"><PromotionCard promotion={p} heading="h2" /></li>)}
          </ul>
        )}
      </div>
    </>
  );
}
