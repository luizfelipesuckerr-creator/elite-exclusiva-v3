import type { Metadata } from "next";
import { StoreForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { adminSettings } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Dados da loja" };
export default async function Store() {
  await requireAdmin("owner");
  return <><Title>Dados da loja</Title><StoreForm settings={await adminSettings()} /></>;
}
