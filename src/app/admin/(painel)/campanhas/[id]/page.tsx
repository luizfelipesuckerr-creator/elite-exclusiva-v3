import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { findCampaign } from "@/lib/admin-data";
import { dateInput } from "@/lib/format";

export const metadata: Metadata = { title: "Editar campanha" };
export default async function EditCampaign({ params }: { params: Promise<{ id: string }> }) {
  const campaign = await findCampaign((await params).id);
  if (!campaign) notFound();
  return <><Title>Editar campanha</Title><CampaignForm campaign={campaign} today={dateInput(new Date())} /></>;
}
