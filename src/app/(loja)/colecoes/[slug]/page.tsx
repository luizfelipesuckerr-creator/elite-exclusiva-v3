import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing, type SearchParams } from "@/components/listing";
import { PageHeader } from "@/components/page-header";
import { getCategories } from "@/lib/data";
import { photoUrl } from "@/lib/photo";

type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return (await getCategories()).find((c) => c.slug === slug);
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params);
  if (!c) return {};
  const description = `${c.description} Veja ${c.name.toLowerCase()} da Elite Exclusiva.`.trim();
  return { title: c.name, description, alternates: { canonical: `/colecoes/${c.slug}` }, openGraph: { title: c.name, description, images: [photoUrl(c.image, 960)] } };
}
export default async function CategoryPage({ params, searchParams }: Props) {
  const c = await find(params);
  if (!c) notFound();
  return (
    <>
      <PageHeader title={c.name} text={c.description} />
      <Listing base={`/colecoes/${c.slug}`} fixed={{ category: c.slug }} searchParams={searchParams} />
    </>
  );
}
