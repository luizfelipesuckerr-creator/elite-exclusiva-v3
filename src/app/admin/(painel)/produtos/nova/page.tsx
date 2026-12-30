import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { adminCategories } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Cadastrar peça" };
export default async function NewProduct() {
  return <><Title>Cadastrar peça</Title><ProductForm categories={await adminCategories()} /></>;
}
