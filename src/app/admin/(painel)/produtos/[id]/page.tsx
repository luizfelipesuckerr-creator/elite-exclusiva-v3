import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { adminCategories, findProduct } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Editar peça" };
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const [product, categories] = await Promise.all([findProduct((await params).id), adminCategories()]);
  if (!product) notFound();
  return <><Title>Editar peça</Title><ProductForm product={product} categories={categories} /></>;
}
