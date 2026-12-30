import type { Metadata } from "next";
import { CampaignForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { dateInput } from "@/lib/format";

export const metadata: Metadata = { title: "Criar campanha" };
export default async function NewCampaign() {
  await requireAdmin("owner");
  return <><Title>Criar campanha</Title><CampaignForm today={dateInput(new Date())} /></>;
}
