import type { Metadata } from "next";
import { Listing, type SearchParams } from "@/components/listing";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Novidades", alternates: { canonical: "/novidades" },
  description: "As peças que acabaram de chegar à Elite Exclusiva.",
};
export default function News({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHeader title="Novidades" text="As peças que acabaram de chegar à loja." />
      <Listing base="/novidades" fixed={{ isNew: true }} searchParams={searchParams} />
    </>
  );
}
