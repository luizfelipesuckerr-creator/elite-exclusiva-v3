import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromotionForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { adminCategories, findPromotion, productOptions } from "@/lib/admin-data";
import { dateInput } from "@/lib/format";

export const metadata: Metadata = { title: "Editar promoção" };
export default async function EditPromotion({ params }: { params: Promise<{ id: string }> }) {
  const [promotion, categories, products] = await Promise.all([findPromotion((await params).id), adminCategories(), productOptions()]);
  if (!promotion) notFound();
  return <><Title>Editar promoção</Title><PromotionForm promotion={promotion} categories={categories} products={products} today={dateInput(new Date())} /></>;
}
