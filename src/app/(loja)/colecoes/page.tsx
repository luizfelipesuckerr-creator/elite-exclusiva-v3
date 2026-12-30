import type { Metadata } from "next";
import { Listing, type SearchParams } from "@/components/listing";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Coleções", alternates: { canonical: "/colecoes" },
  description: "Todas as peças da Elite Exclusiva: vestidos, biquínis, conjuntos, moda casual e moda elegante.",
};
export default function Collections({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHeader title="Coleções" text="Todas as peças da loja. Escolha uma categoria, busque pelo nome ou filtre pelo seu tamanho." />
      <Listing base="/colecoes" searchParams={searchParams} />
    </>
  );
}
