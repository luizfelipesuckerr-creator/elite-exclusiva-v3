import type { Metadata } from "next";
import { PromotionForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { adminCategories, productOptions } from "@/lib/admin-data";
import { dateInput } from "@/lib/format";

export const metadata: Metadata = { title: "Criar promoção" };
export default async function NewPromotion() {
  const [categories, products] = await Promise.all([adminCategories(), productOptions()]);
  return <><Title>Criar promoção</Title><PromotionForm categories={categories} products={products} today={dateInput(new Date())} /></>;
}
